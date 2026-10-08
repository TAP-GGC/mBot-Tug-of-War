import asyncio
from threading import Thread
from flask import Flask, jsonify, request
from bleak import BleakClient


# =========================
# mBot connections
# =========================

PLAYER1_ADDRESS = "70:3E:97:EB:53:99"
PLAYER2_ADDRESS = "70:3E:97:EB:5D:62"

WRITE_UUID = "0000ffe3-0000-1000-8000-00805f9b34fb"

NOTIFY_UUID = "0000ffe2-0000-1000-8000-00805f9b34fb"

COLLISION_PINS = {
    1: [0x41],          # mBot 1: A11
    2: [0x41, 0x42],    # mBot 2: A11 + A12
}


collision_values = {
    1: {
        0x41: 1.0,
    },
    2: {
        0x41: 1.0,
        0x42: 1.0,
    },
}

race_winner = None
race_active = False

async def read_collision_pin(client, player, pin):
    if client is None or not client.is_connected:
        return None

    # Each robot uses its own request indexes.
    # A11 = index 0
    # A12 = index 1
    if pin == 0x41:
        request_index = 0
    elif pin == 0x42:
        request_index = 1
    else:
        return None

    packet = bytes([
        0xFF,
        0x55,
        0x04,
        request_index,
        0x01,
        0x1E,
        pin,
    ])

    try:
        await client.write_gatt_char(
            WRITE_UUID,
            packet,
            response=False,
        )
    except Exception as error:
        print(
            f"Collision read error "
            f"Player {player}, pin {hex(pin)}: {error}"
        )
        return None

    await asyncio.sleep(0.05)

    return collision_values[player].get(pin)

def make_collision_handler(player):
    def collision_notification_handler(sender, data):
        if len(data) < 10:
            return

        if data[0] != 0xFF or data[1] != 0x55:
            return

        try:
            import struct

            request_index = data[2]

            value = struct.unpack(
                "<f",
                data[4:8],
            )[0]

            if request_index == 0:
                pin = 0x41  # A11
            elif request_index == 1:
                pin = 0x42  # A12
            else:
                return

            collision_values[player][pin] = value


        except Exception as error:
            print(
                f"Collision response error: {error}"
            )

    return collision_notification_handler

async def collision_monitor():
    global race_winner, race_active
    previous_values = {
        1: {
            0x41: 1.0,
        },
        2: {
            0x41: 1.0,
            0x42: 1.0,
        },
    }

    while True:
        if client1 is not None and client1.is_connected:
            await read_collision_pin(client1, 1, 0x41)
            await asyncio.sleep(0.05)

        if client2 is not None and client2.is_connected:
            await read_collision_pin(client2, 2, 0x41)
            await asyncio.sleep(0.05)

            await read_collision_pin(client2, 2, 0x42)
            await asyncio.sleep(0.05)

        for player, pins in collision_values.items():
            for pin, value in pins.items():
                previous = previous_values[player][pin]

                if previous == 1.0 and value == 0.0:
                    robot_name = "mBot 1" if player == 1 else "mBot 2"
                    button = "A11" if pin == 0x41 else "A12"

                    print(f"*** {robot_name} {button} PRESSED ***")

                    if race_active and race_winner is None:
                        race_winner = player
                        race_active = False
                        print(f"*** RACE WINNER: PLAYER {player} ***")

                previous_values[player][pin] = value

        await asyncio.sleep(0.1)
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

async def set_led_color(client, r, g, b):
    if client is None or not client.is_connected:
        raise RuntimeError("Robot is not connected")

    for port in (0x43, 0x44):
        packet = bytes([
            0xFF,
            0x55,
            0x09,
            0x00,
            0x02,
            0x08,
            port,
            0x00,
            0x00,
            r,
            g,
            b,
        ])

        await client.write_gatt_char(
            WRITE_UUID,
            packet,
            response=False,
        )

        await asyncio.sleep(0.05)
        
async def set_winner_leds(winner):
    if winner == 1:
        await set_led_color(client1, 0, 255, 0)
        await set_led_color(client2, 0, 0, 0)

    elif winner == 2:
        await set_led_color(client1, 0, 0, 0)
        await set_led_color(client2, 0, 255, 0)

async def turn_off_leds():
    await set_led_color(client1, 0, 0, 0)
    await set_led_color(client2, 0, 0, 0)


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
        print("*** STARTING MOVEMENT ***")
        await move_function(client)

        await asyncio.sleep(0.5)

        print("*** SENDING STOP ***")
        await stop_robot(client)
        print("*** STOP SENT ***")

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

        

            await client.start_notify(
                NOTIFY_UUID,
                make_collision_handler(player),
            )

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

    asyncio.create_task(collision_monitor())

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

@app.route("/robot/collision", methods=["GET"])
def robot_collision():
    return jsonify({
        "collision": race_winner is not None,
        "winner": race_winner,
        "active": race_active,
    })

@app.route("/robot/player<int:player>/color", methods=["POST"])
def set_robot_color(player):
    if player not in (1, 2):
        return jsonify({
            "status": "error",
            "message": "Invalid player",
        }), 400

    client = client1 if player == 1 else client2

    if client is None or not client.is_connected:
        return jsonify({
            "status": "error",
            "message": f"Player {player} robot is not connected",
        }), 503

    data = request.get_json(silent=True) or {}
    color = data.get("color")

    colors = {
        "red": (255, 0, 0),
        "green": (0, 255, 0),
        "blue": (0, 0, 255),
        "off": (0, 0, 0),
    }

    if color not in colors:
        return jsonify({
            "status": "error",
            "message": "Invalid color",
        }), 400

    r, g, b = colors[color]

    asyncio.run_coroutine_threadsafe(
        set_led_color(client, r, g, b),
        loop,
    )

    return jsonify({
        "status": "ok",
        "player": player,
        "color": color,
    })

# =========================
# Player 1 movement
# =========================

@app.route("/robot/player1/forward", methods=["POST"])
def player1_forward():
    global race_active, race_winner

    if not player1_connected:
        return jsonify({
            "status": "error",
            "message": "Player 1 robot is not connected",
        }), 503

    if not race_active:
        race_active = True
        race_winner = None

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



# =========================
# Player 2 movement
# =========================

@app.route("/robot/player2/forward", methods=["POST"])
def player2_forward():
    global race_active, race_winner

    if not player2_connected:
        return jsonify({
            "status": "error",
            "message": "Player 2 robot is not connected",
        }), 503

    if not race_active:
        race_active = True
        race_winner = None
        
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

@app.route("/robot/race/winner", methods=["POST"])
def set_race_winner():
    data = request.get_json()
    winner = data.get("winner")

    if winner not in (1, 2):
        return jsonify({
            "status": "error",
            "message": "Invalid winner",
        }), 400

    asyncio.run_coroutine_threadsafe(
        set_winner_leds(winner),
        loop,
    )

    return jsonify({
        "status": "winner leds set",
        "winner": winner,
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

@app.route("/robot/race/reset", methods=["POST"])
def reset_race():
    global race_active, race_winner

    race_active = False
    race_winner = None

    return jsonify({
        "status": "race reset",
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