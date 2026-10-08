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
  direction: 'forward'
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

  return response.json() as Promise<{
  collision: boolean
  winner: 1 | 2 | null
  active: boolean
}>
}

export async function resetRobotRace() {
  const response = await fetch(
    `${ROBOT_SERVER}/robot/race/reset`,
    {
      method: 'POST',
    },
  )

  if (!response.ok) {
    throw new Error('Robot race reset failed')
  }

  return response.json()
}

export async function setRobotRaceWinner(winner: 1 | 2) {
  const response = await fetch(
    `${ROBOT_SERVER}/robot/race/winner`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        winner,
      }),
    },
  )

  if (!response.ok) {
    throw new Error('Robot winner LED update failed')
  }

  return response.json()
}