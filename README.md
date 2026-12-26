# Ten WebXR Projects

![Ten projects, from painting a ball to meeting in a shared room](docs/cover.jpg)

Ten small AR and VR projects that open in your browser. Each is one short JavaScript file you can read in a few minutes. No headset? Every project also works with a mouse or a finger.

**[Open the projects](https://chhavi-gg.github.io/ten-webxr-projects/)**

| Before you start | |
| --- | --- |
| **Who it's for** | People who finished a few lessons and ask "what do I build now?" |
| **Know first** | Some JavaScript. [WebXR Lessons](https://github.com/chhavi-gg/webxr-lessons) first helps |
| **Why it matters** | You learn AR and VR by finishing small things, not by starting big ones |
| **At the end** | Ten small apps that work with a mouse, a phone and a headset |
| **Time and cost** | 1 to 2 hours each, free. No headset needed |

## Start

Open any project from the page above. To change the code, copy it to your computer:

```bash
git clone https://github.com/chhavi-gg/ten-webxr-projects.git
cd ten-webxr-projects
npx serve .
```

You need [Node.js](https://nodejs.org) for the last line. Then open the address it prints. A headset only allows VR on a secure address (https), so the easiest way to try your own version is to fork this and switch on GitHub Pages.

All ten share [kit.js](kit.js). It makes the room and the headset button, and turns a mouse, a finger, a controller and a pinch into the same thing: a pointer. That's why the projects stay short.

## Basic

### 1. Paint a ball

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/1-paint-a-ball.html)** · [Code](projects/1-paint-a-ball.js)

<img src="docs/shot-1.jpg" width="560" alt="Paint a ball">

Point at a ball and press. Press again for the next colour.

![How it works](docs/1.jpg)

**You learn:** One event for a click, a tap, a trigger and a pinch.

### 2. Planets on a table

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/2-planets-on-a-table.html)** · [Code](projects/2-planets-on-a-table.js)

<img src="docs/shot-2.jpg" width="560" alt="Planets on a table">

Point at a planet to see how long its year is.

![How it works](docs/2.jpg)

**You learn:** Groups inside groups, so orbits take one line.

### 3. Pop the balloons

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/3-pop-the-balloons.html)** · [Code](projects/3-pop-the-balloons.js)

<img src="docs/shot-3.jpg" width="560" alt="Pop the balloons">

Press a balloon to pop it. You have 30 seconds.

![How it works](docs/3.jpg)

**You learn:** A game loop, a score and sound without files.

## Middle

### 4. Play the drums

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/4-play-the-drums.html)** · [Code](projects/4-play-the-drums.js)

<img src="docs/shot-4.jpg" width="560" alt="Play the drums">

Press the pads. In a headset, hit them from above.

![How it works](docs/4.jpg)

**You learn:** Noticing a real hit, and a buzz in the hand.

### 5. Measure your room

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/5-measure-your-room.html)** · [Code](projects/5-measure-your-room.js)

<img src="docs/shot-5.jpg" width="560" alt="Measure your room">

Press the floor twice to measure. In AR it’s your real floor. On an Android phone with Chrome, press **Enter AR** and move the phone slowly until the ring appears.

![How it works](docs/5.jpg)

**You learn:** Finding real surfaces with a hit test.

### 6. Draw in the air

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/6-draw-in-the-air.html)** · [Code](projects/6-draw-in-the-air.js)

<img src="docs/shot-6.jpg" width="560" alt="Draw in the air">

Hold and move to draw. Pick a colour below, or the white box to clear.

![How it works](docs/6.jpg)

**You learn:** Turning a path into a shape, and freeing memory.

### 7. Walk a gallery

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/7-walk-a-gallery.html)** · [Code](projects/7-walk-a-gallery.js)

<img src="docs/shot-7.jpg" width="560" alt="Walk a gallery">

Press the floor to go there. Drag to look around.

![How it works](docs/7.jpg)

**You learn:** Moving people without making them feel sick.

## Advanced

### 8. Build with blocks

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/8-build-with-blocks.html)** · [Code](projects/8-build-with-blocks.js)

<img src="docs/shot-8.jpg" width="560" alt="Build with blocks">

Drag a block. Let go and it clicks into place.

![How it works](docs/8.jpg)

**You learn:** Holding things, and snapping them to a grid.

### 9. Press real buttons

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/9-press-real-buttons.html)** · [Code](projects/9-press-real-buttons.js)

<img src="docs/shot-9.jpg" width="560" alt="Press real buttons">

Press a button to change the light. In a headset, push with your finger.

![How it works](docs/9.jpg)

**You learn:** Fingertips, and buttons that don’t flicker.

### 10. Meet in a room

**[Open](https://chhavi-gg.github.io/ten-webxr-projects/projects/10-meet-in-a-room.html)** · [Code](projects/10-meet-in-a-room.js)

<img src="docs/shot-10.jpg" width="560" alt="Meet in a room">

Open this page in two windows side by side. Hit the ball. Two windows of the same browser can see each other. For people in different places, the same small messages have to go through a server.

![How it works](docs/10.jpg)

**You learn:** Sharing a room: send little, and fill in the gaps.

## Three ideas to try

- **Easy:** **Project 1:** give every ball its own sound.
- **Medium:** **Project 5:** add up three walls to get the length of a room.
- **Harder:** **Project 10:** give each visitor a name above their head.

## Where this is used at work

Measuring, pressing buttons and meeting in a shared room are the building blocks of training and design apps in VR.

## Next step

Choose one project, make it better than this one, and record a 30-second video of it. Then go on with [the AR/VR path](https://github.com/chhavi-gg/xr-developer-roadmap).

## If something goes wrong

| What you see | What to do |
|---|---|
| No "Enter VR" or "Enter AR" button | The browser or device has no support for it. Use a headset's own browser, or Chrome on an Android phone for AR. iPhone Safari doesn't support WebXR. |
| An empty page from your own computer | Don't double-click the file. Open it through `npx serve .` |
| No sound | Press something first. Browsers keep quiet until you do. |

## Tested

All ten were played with a mouse in Chrome, and nine in a simulated Quest 3 with controllers. For project 5, the simulator could only start AR, because it has no floor to measure. None has been tried on a real phone or headset yet.

Built with [three.js](https://threejs.org) (MIT). This code is under the MIT licence. See [LICENSE](LICENSE).
