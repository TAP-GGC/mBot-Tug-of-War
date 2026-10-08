'use client'

export const ROBOT_SERVER_URL = 'http://127.0.0.1:5001'

export async function checkRobotConnection(
  signal?: AbortSignal,
): Promise<boolean> {
  try {
    const response = await fetch(`${ROBOT_SERVER_URL}/robot/status`, {
        method: 'GET',
        signal,
        cache: 'no-store',
      },
    )

    if (!response.ok) {
      return false
    }

    const data = await response.json()

    return data.connected === true
  } catch {
    return false
  }
}

export async function checkRobotConnections(
  signal?: AbortSignal,
): Promise<{
  player1: boolean
  player2: boolean
}> {
  const response = await fetch('http://127.0.0.1:5001/robot/status', {
    method: 'GET',
    signal,
  })

  if (!response.ok) {
    throw new Error('Robot server unavailable')
  }

  const data = await response.json()

  return {
    player1: Boolean(data.player1),
    player2: Boolean(data.player2),
  }
}

export async function setRobotColor(
  player: 1 | 2,
  color: 'red' | 'green' | 'blue' | 'off',
): Promise<boolean> {
  try {
    const response = await fetch(`${ROBOT_SERVER_URL}/robot/player${player}/color`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ color }),
    })

    return response.ok
  } catch {
    return false
  }
}