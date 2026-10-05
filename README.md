<p align="center">
  <img alt="mBot Coding Mayhem logo (placeholder, to be replaced)" src="media/logos/Transparent Version.png" height="350" />
  <h1 align="center">mBot Coding Mayhem</h1>
  <p align="center">A programming workshop game, played with PS4 controllers and a real robot, by Team Afro</p>
</p>

## About
The objective of the workshop is to show kids that programming is not a daunting task and that they can do it too.

Participants play **mBot Coding Mayhem**, a fast-paced game made of short Python-themed "microgames." Players use PS4 controllers to answer programming challenges such as tracing a loop, spotting a bug, or ordering lines of code. Every answer physically moves a real mBot robot: in Solo mode a correct answer pushes the robot away, and in Two Player mode players race to pull the robot to their side in a tug of war.

## :bulb: Project Information
* <b>Difficulty Level:</b> Beginner
* <b>Target Audience:</b> K-12
* <b>Duration of Workshop:</b> 1 hour and 15 minutes
* <b>Needed Materials:</b> A computer, one or two PS4 controllers with USB cables (two for Two Player mode), an mBot robot (connected over Bluetooth), and Python for the robot server
* <b>Learning Outcomes:</b> The primary goal of this project is to teach participants basic Python programming ideas, including variables, conditionals, loops, functions, Booleans and debugging, and to build their confidence that they can learn to code.
* <b>Main Technologies:</b> Next.js/React (the game interface), Python (the robot server), the mBot (the robot), and PS4 controllers (player input).
* [Technology Ambassador Program](https://tapggc.org/) <b>(TAP)</b> is a project-based class that provides a collaborative environment for students to work with their fellow classmates on a semester-long project using technologies of their choice. TAP strives to increase participation in IT through numerous outreach activities and workshops that are designed to showcase the creative and fun side of technology.

## :pencil2: Team: Team Afro

* David Jones
* Rahsun Mclaurin
* Caleb Polk

## :mortar_board: Advisors
* Dr. Anca Doloc Mihu
* Dr. Cindy Robertson

## :page_with_curl: Project Description
mBot Coding Mayhem is a browser-based game that connects to a physical mBot robot. The game has two modes:

* **Solo / Bomb Mode:** You play alone while the mBot creeps closer. Correct answers push it away and wrong answers let it move closer.
* **Two Player Tug of War:** Two players answer the same challenges at the same time. The first correct answer pulls the mBot toward that player's side.

Before each game, a **Ready Check** screen confirms that the controllers and the robot are connected, and each player presses X to confirm they are ready. There are four difficulty levels (Easy, Medium, Hard and Extreme) with round timers of 30, 25, 20 and 20 seconds. Higher difficulties use more complex code and more misleading answer choices instead of only shorter timers.

The microgames include Quick Code, Bubble Blitz, Lane Logic, Bug Hunt, Code Order, Match Attack, Trace Race, Boolean Blitz, Loop Lab, Function Forge, Complexity Crash, Loop Count, and Algorithm Arena (a two-player maze race on Hard and Extreme). After every round, the game shows the correct answer and a short explanation, so mistakes become learning moments. In Two Player mode, both players must acknowledge the result before the next round starts.

## :computer: Technology
* **Next.js / React / TypeScript / Tailwind CSS** power the game interface in the browser.
* **PS4 controllers** are read through the browser's Gamepad API. X, Circle, Square and Triangle select answers 1-4, and the left stick works like a D-pad.
* **Python** runs a small local robot server (port 5001) that relays commands from the game to the mBot over Bluetooth.
* **mBot** is the physical robot that moves forward and backward as players answer.
* We chose these technologies to make programming feel hands-on, physical and fun, so that kids can see that coding is something they can do.

## :file_folder: Repository Structure
```
code/
  CodingMayhem/mayhem_work/   The final game (Next.js app)
  tug_of_war/                 An earlier prototype (Flask and Next.js versions)
documents/                    Tutorial, workshop and publication materials
media/                        Logos, photos, videos and technology images
resources/                    Additional resources
```

## Project Setup/Installation
The game lives in `code/CodingMayhem/mayhem_work`.

**Requirements:** [Node.js](https://nodejs.org/) (with npm). To play with the robot you also need the mBot Python/BLE server running on port 5001.

1. Open a terminal in `code/CodingMayhem/mayhem_work`.
2. Install dependencies:
   ```
   npm install
   ```
   On Windows PowerShell, use `npm.cmd install` instead.
3. Start the game:
   ```
   npm run dev
   ```
   (`npm.cmd run dev` on PowerShell.)
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Connecting the hardware
1. Connect PS4 controller 1 by USB. For Two Player mode, also connect controller 2.
2. Start the mBot Python/BLE server on port 5001 and connect the mBot over Bluetooth. The game expects the server to provide `/robot/status`, `/robot/forward`, `/robot/backward` and `/robot/stop`.
3. The Ready Check screen verifies the controllers and safely tests the mBot with `/robot/stop`.
4. Each player presses X to confirm they are READY. The Start button unlocks once every required system is ready.

### Developer Test Lab
When running with `npm run dev`, the Main Menu shows a **DEV LAB** button. It skips the hardware Ready Check, so you can test microgames without an mBot or controllers. Keyboard fallback: Player 1 uses `1`/`2`/`3`/`4` for X/Circle/Square/Triangle, and Player 2 uses `7`/`8`/`9`/`0`.

## Usage
1. Choose **Solo** or **Two Player** mode, then pick a difficulty.
2. Complete the Ready Check (each player presses X).
3. Read the intro for each microgame, then answer before the timer runs out:
   * **X** = choice 1
   * **Circle** = choice 2
   * **Square** = choice 3
   * **Triangle** = choice 4
   * **Left stick** = left/right/up/down in microgames that need movement
4. Watch the mBot move based on your answers, read the explanation after each round, and press X to continue.
5. Keep playing until the mBot is pulled to one player's side (Two Player) or you survive the challenges (Solo).

## :memo: Publications
_Coming soon._

## :open_hands: Outreach
_Coming soon._

## :mag_right: Similar Projects
_Coming soon._

## License
See the [LICENSE](LICENSE) file.
```