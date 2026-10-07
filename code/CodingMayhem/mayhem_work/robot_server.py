import asyncio
from threading import Thread
from flask import Flask, jsonify
from bleak import BleakClient


# =========================
# mBot connections
# =========================

PLAYER1_ADDRESS = "70:3E:97:EB:53:99"
PLAYER2_ADDRESS = "70:3E:97:EB:5D:62"

WRITE_UUID = "0000ffe3-0000-1000-8000-00805f9b34fb"


# =========================
# Motor ports
# =========================

MOTORS = [0x01, 0x09, 0x02, 0x0A]


# =========================
# Flask
# =========================

app = Flask(__name__)


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "http://localhost:3000"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


# =========================
# Robot state
# =========================

client1 = None
client2 = None

player1_connected = False
player2_connected = False

loop = None


# =========================
# Motor packet
# =========================

def motor_packet(motor, speed):
    speed &= 0xFFFF

    return bytes([
        0xFF,
        0x55,
        0x06,
        0x00,
        0x02,
        0x0A,
        motor,
        speed & 0xFF,
        (speed >> 8) & 0xFF,
    ])


# =========================
# Motor control
# =========================

async def send_motor(client, motor, speed):
    if client is None or not client.is_connected:
        raise RuntimeError("Robot is not connected")

    await client.write_gatt_char(
        WRITE_UUID,
        motor_packet(motor, speed),
        response=False,
    )

    print(
        f"Sent motor {hex(motor)} speed {speed}"
    )

    await asyncio.sleep(0.05)


async def stop_robot(client):
    if client is None or not client.is_connected:
        return

    for motor in MOTORS:
        await send_motor(client, motor, 0)


async def move_forward(client):
    await send_motor(client, 0x01, -128)
    await send_motor(client, 0x09, -128)
    await send_motor(client, 0x02, 128)
    await send_motor(client, 0x0A, 128)

async def move_backward(client):
    await send_motor(client, 0x01, 128)
    await send_motor(client, 0x09, 128)
    await send_motor(client, 0x02, -128)
    await send_motor(client, 0x0A, -128)

async def pull_and_stop(client, move_function):
    if client is None or not client.is_connected:
        print("Cannot move: robot is not connected.")
        return

    try:
        await move_function(client)

        await asyncio.sleep(2)

        await stop_robot(client)

    except Exception as error:
        print(f"Robot movement error: {error}")


# =========================
# Bluetooth connection
# =========================

async def connect_robot(player, address):
    global client1, client2, player1_connected, player2_connected

    print(f"Connecting Player {player} robot at {address}...")

    client = BleakClient(address)

    try:
        await client.connect()

        if client.is_connected:
            print(f"Player {player} mBot connected!")

            await stop_robot(client)

            if player == 1:
                client1 = client
                player1_connected = True
            else:
                client2 = client
                player2_connected = True

            return client

    except Exception as error:
        print(f"Player {player} robot unavailable: {error}")

    return None


async def robot_loop():
    global client1
    global client2
    global player1_connected
    global player2_connected

    client1 = await connect_robot(
        1,
        PLAYER1_ADDRESS,
    )

    client2 = await connect_robot(
        2,
        PLAYER2_ADDRESS,
    )

    print(
        f"Player 1 connected: {player1_connected}"
    )

    print(
        f"Player 2 connected: {player2_connected}"
    )

    # Keep the BLE asyncio loop alive.
    while True:
        await asyncio.sleep(1)

        if (
            client1 is not None
            and not client1.is_connected
        ):
            player1_connected = False

        if (
            client2 is not None
            and not client2.is_connected
        ):
            player2_connected = False


# =========================
# API routes
# =========================

@app.route("/robot/status", methods=["GET"])
def robot_status():

    return jsonify({
        "connected": (
            player1_connected
            or player2_connected
        ),
        "player1": player1_connected,
        "player2": player2_connected,
    })


# =========================
# Player 1 movement
# =========================

@app.route("/robot/player1/forward", methods=["POST"])
def player1_forward():

    if not player1_connected:
        return jsonify({
            "status": "error",
            "message": "Player 1 robot is not connected",
        }), 503

    asyncio.run_coroutine_threadsafe(
        pull_and_stop(
            client1,
            move_forward,
        ),
        loop,
    )

    return jsonify({
        "status": "player 1 forward",
    })


@app.route("/robot/player1/backward", methods=["POST"])
def player1_backward():

    if not player1_connected:
        return jsonify({
            "status": "error",
            "message": "Player 1 robot is not connected",
        }), 503

    asyncio.run_coroutine_threadsafe(
        pull_and_stop(
            client1,
            move_backward,
        ),
        loop,
    )

    return jsonify({
        "status": "player 1 backward",
    })


# =========================
# Player 2 movement
# =========================

@app.route("/robot/player2/forward", methods=["POST"])
def player2_forward():

    if not player2_connected:
        return jsonify({
            "status": "error",
            "message": "Player 2 robot is not connected",
        }), 503

    asyncio.run_coroutine_threadsafe(
        pull_and_stop(
            client2,
            move_forward,
        ),
        loop,
    )

    return jsonify({
        "status": "player 2 forward",
    })


@app.route("/robot/player2/backward", methods=["POST"])
def player2_backward():

    if not player2_connected:
        return jsonify({
            "status": "error",
            "message": "Player 2 robot is not connected",
        }), 503

    asyncio.run_coroutine_threadsafe(
        pull_and_stop(
            client2,
            move_backward,
        ),
        loop,
    )

    return jsonify({
        "status": "player 2 backward",
    })


# =========================
# Generic movement
# =========================

@app.route("/robot/forward", methods=["POST"])
def forward():

    # Keep old endpoint working.
    # It uses Player 2 because that is the robot
    # currently known to be powered and working.

    if not player2_connected:
        return jsonify({
            "status": "error",
            "message": "Player 2 robot is not connected",
        }), 503

    asyncio.run_coroutine_threadsafe(
        pull_and_stop(
            client2,
            move_forward,
        ),
        loop,
    )

    return jsonify({
        "status": "forward pull",
    })


@app.route("/robot/backward", methods=["POST"])
def backward():

    if not player2_connected:
        return jsonify({
            "status": "error",
            "message": "Player 2 robot is not connected",
        }), 503

    asyncio.run_coroutine_threadsafe(
        pull_and_stop(
            client2,
            move_backward,
        ),
        loop,
    )

    return jsonify({
        "status": "backward pull",
    })


# =========================
# Stop
# =========================

@app.route("/robot/player1/stop", methods=["POST"])
def player1_stop():

    asyncio.run_coroutine_threadsafe(
        stop_robot(client1),
        loop,
    )

    return jsonify({
        "status": "player 1 stopped",
    })


@app.route("/robot/player2/stop", methods=["POST"])
def player2_stop():

    asyncio.run_coroutine_threadsafe(
        stop_robot(client2),
        loop,
    )

    return jsonify({
        "status": "player 2 stopped",
    })


@app.route("/robot/stop", methods=["POST"])
def stop_all():

    asyncio.run_coroutine_threadsafe(
        stop_robot(client1),
        loop,
    )

    asyncio.run_coroutine_threadsafe(
        stop_robot(client2),
        loop,
    )

    return jsonify({
        "status": "all robots stopped",
    })


# =========================
# Start server
# =========================

def start_robot():

    global loop

    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)

    loop.run_until_complete(
        robot_loop()
    )


if __name__ == "__main__":

    robot_thread = Thread(
        target=start_robot,
        daemon=True,
    )

    robot_thread.start()

    print(
        "Robot server running on "
        "http://127.0.0.1:5001"
    )

    app.run(
        host="127.0.0.1",
        port=5001,
        debug=False,
        use_reloader=False,
    )