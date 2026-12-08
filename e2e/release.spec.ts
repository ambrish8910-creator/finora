import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
const pages=['overview','transactions','budgets','wallets','goals','subscriptions','analytics','calendar','simulator','settings'];
const ledgerKey='finora.ledger.v3';
async function add(page:Page,label:string){
  await expect(page.locator('main')).toHaveAttribute('data-write-access','ready');
  await page.getByRole('button',{name:'New transaction',exact:true}).click();
  const form=page.getByRole('dialog');
  await form.getByLabel('Description').fill(label);
  await form.getByLabel('Amount (INR)').fill('123.45');
  await form.getByRole('button',{name:'Save transaction'}).click();
  await expect(form).not.toBeVisible();
}
test('all ten routes render at desktop, tablet and mobile widths',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const width of [1280,768,390,320]){
    await page.setViewportSize({width,height:900});
    for(const route of pages){
      await page.goto(`/#/${route}`);
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.locator(`nav a[href="#/${route}"]`)).toHaveAttribute('aria-current','page');
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
      expect(overflow,`${route} at ${width}px`).toBeLessThanOrEqual(2);
    }
  }
  expect(errors).toEqual([]);
});
test('create, persist and delete a transaction',async({page})=>{
  await page.goto('/#/transactions');await add(page,'Release smoke transaction');
  await page.reload();await page.getByRole('textbox',{name:'Search transactions'}).fill('Release smoke transaction');
  await expect(page.getByText('Release smoke transaction',{exact:true})).toBeVisible();
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Delete Release smoke transaction'}).click();
  await expect(page.getByText('Release smoke transaction',{exact:true})).toHaveCount(0);
  await page.reload();await page.getByRole('textbox',{name:'Search transactions'}).fill('Release smoke transaction');await expect(page.getByText('No matching transactions')).toBeVisible();
});
test('keyboard command palette and persisted device theme',async({page})=>{
  await page.goto('/#/overview');
  // Wait for React to mount before sending the first real keyboard event.
  await expect(page.locator('main h1')).toBeVisible();
  const skip=page.getByRole('button',{name:'Skip to content',exact:true});
  await page.keyboard.press('Tab');await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();
  await expect(page).toHaveURL(/#\/overview$/);
  await page.keyboard.press('Control+k');
  const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
  await dialog.getByRole('textbox').fill('wallets');await page.keyboard.press('ArrowDown');
  await expect(dialog.getByRole('button',{name:'Wallets',exact:true})).toBeFocused();await page.keyboard.press('Enter');await expect(page).toHaveURL(/#\/wallets$/);
  await page.goto('/#/settings');await page.getByLabel('Colour theme').selectOption('system');await page.emulateMedia({colorScheme:'dark'});await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.reload();await expect(page.getByLabel('Colour theme')).toHaveValue('system');await page.emulateMedia({colorScheme:'light'});await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
test('stale tab cannot save over newer ledger',async({page,context})=>{
  await page.goto('/#/transactions');await expect(page.locator('main')).toHaveAttribute('data-write-access','ready');const stale=await context.newPage();await stale.goto('/#/transactions');await add(page,'Primary tab record');
  await expect(stale.getByRole('alert')).toContainText(/changed in another tab|editing access/);
  await stale.getByRole('button',{name:'New transaction',exact:true}).click();const form=stale.getByRole('dialog');await form.getByLabel('Description').fill('Stale tab record');await form.getByLabel('Amount (INR)').fill('10');await form.getByRole('button',{name:'Save transaction'}).click();
  await expect(form.getByRole('alert')).toContainText(/changed in another tab|editing access/);
  const saved=await page.evaluate(key=>localStorage.getItem(key),ledgerKey);expect(saved).toContain('Primary tab record');expect(saved).not.toContain('Stale tab record');
  await form.getByRole('button',{name:'Cancel'}).click();await page.close();await stale.getByRole('button',{name:'Reload saved records'}).click();await stale.getByRole('textbox',{name:'Search transactions'}).fill('Primary tab record');await expect(stale.getByText('Primary tab record',{exact:true})).toBeVisible();
});
test('storage write failure does not pretend to save',async({page})=>{
  await page.goto('/#/transactions');await add(page,'Saved before quota error');
  await page.evaluate(key=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('Test quota error','QuotaExceededError');return original.call(this,k,v);};},ledgerKey);
  await page.getByRole('button',{name:'New transaction',exact:true}).click();const form=page.getByRole('dialog');await form.getByLabel('Description').fill('Unsaved record');await form.getByLabel('Amount (INR)').fill('10');await form.getByRole('button',{name:'Save transaction'}).click();await expect(form.getByRole('alert')).toContainText('not saved');
  const saved=await page.evaluate(key=>localStorage.getItem(key),ledgerKey);expect(saved).toContain('Saved before quota error');expect(saved).not.toContain('Unsaved record');
});
test('backup, reset and restore round trip',async({page})=>{
  await page.goto('/#/transactions');await add(page,'Backup smoke record');await page.goto('/#/settings');
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Download JSON backup'}).click();const download=await downloadPromise;const file=await download.path();if(!file)throw Error('Backup download unavailable');
  await page.getByRole('textbox',{name:'Confirmation'}).fill('RESET');page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear all records'}).click();
  await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)??'{}').items?.length,ledgerKey)).toBe(0);
  await page.getByLabel('Restore JSON').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:await (await import('node:fs/promises')).readFile(file)});
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Restore backup'}).click();await page.goto('/#/transactions');await page.getByRole('textbox',{name:'Search transactions'}).fill('Backup smoke record');await expect(page.getByText('Backup smoke record',{exact:true})).toBeVisible();
});
test('offline reload and local persistence',async({page,context,browserName})=>{
  test.skip(browserName!=='chromium','Offline service worker emulation is verified in Chromium first.');
  await page.goto('/#/transactions');
  const heading=page.getByRole('heading',{name:'Transactions.',exact:true});
  await expect(heading).toBeVisible();
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  try{
    await page.reload();await expect(heading).toBeVisible();
    await expect(page.getByText('Offline · Your records are still stored on this device.',{exact:true})).toBeVisible();
    await expect(page.locator('.shell')).toHaveCSS('display','grid');
    await add(page,'Offline transaction');await page.reload();await expect(heading).toBeVisible();
    await page.getByRole('textbox',{name:'Search transactions'}).fill('Offline transaction');
    await expect(page.getByText('Offline transaction',{exact:true})).toBeVisible();
  }finally{await context.setOffline(false);}
});
