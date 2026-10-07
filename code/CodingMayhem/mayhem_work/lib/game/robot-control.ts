const ROBOT_SERVER = 'http://127.0.0.1:5001'

export async function getRobotStatus() {
  const response = await fetch(`${ROBOT_SERVER}/robot/status`)

  if (!response.ok) {
    throw new Error('Robot server unavailable')
  }

  return response.json() as Promise<{
    connected: boolean
    player1: boolean
    player2: boolean
  }>
}

export async function moveRobot(
  player: 1 | 2,
  direction: 'forward' | 'backward',
) {
  const response = await fetch(
    `${ROBOT_SERVER}/robot/player${player}/${direction}`,
    {
      method: 'POST',
    },
  )

  if (!response.ok) {
    throw new Error('Robot movement failed')
  }

  return response.json()
}

export async function stopRobot() {
  const response = await fetch(`${ROBOT_SERVER}/robot/stop`, {
    method: 'POST',
  })

  if (!response.ok) {
    throw new Error('Robot stop failed')
  }

  return response.json()
}

export async function checkRobotCollision() {
  const response = await fetch(`${ROBOT_SERVER}/robot/collision`)

  if (!response.ok) {
    throw new Error('Collision check failed')
  }

  return response.json() as Promise<{ collision: boolean }>
}