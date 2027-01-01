// Use Chrome DevTools Protocol to interact with the game
const CDP = require('chrome-remote-interface');
const fs = require('fs');

async function run() {
  let client;
  try {
    client = await CDP({port: 9222});
    const {Page, Runtime, Input} = client;
    await Page.enable();
    await Runtime.enable();

    // Wait for game to load
    await Page.navigate({url: 'https://poipoi-game.vercel.app/'});
    await Page.loadEventFired();
    await new Promise(r => setTimeout(r, 5000));

    // Screenshot menu
    const {data: shot1} = await Page.captureScreenshot();
    fs.writeFileSync('/tmp/scr-menu.png', Buffer.from(shot1, 'base64'));
    console.log('Saved menu screenshot');

    // Click center (START button)
    const {result: clickResult} = await Runtime.evaluate({
      expression: `(() => {
        const canvas = document.querySelector('canvas');
        if (!canvas) return 'no canvas';
        const rect = canvas.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + 360;
        const ev = (type) => new PointerEvent(type, {clientX: x, clientY: y, bubbles: true, pointerType: 'mouse', button: 0});
        canvas.dispatchEvent(ev('pointerdown'));
        canvas.dispatchEvent(ev('pointerup'));
        return 'clicked at ' + x + ',' + y;
      })()`
    });
    console.log('Click result:', clickResult.value);

    // Wait for character select
    await new Promise(r => setTimeout(r, 2000));

    const {data: shot2} = await Page.captureScreenshot();
    fs.writeFileSync('/tmp/scr-charselect.png', Buffer.from(shot2, 'base64'));
    console.log('Saved charselect screenshot');

  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    if (client) await client.close();
  }
}

run();
