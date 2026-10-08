import { GameShell } from '@/components/game/game-shell'
import { getRobotStatus } from '@/lib/game/robot-control'

export default function Page() {
  return <GameShell />
}

<button
  type="button"
  onClick={async () => {
    try {
      const status = await getRobotStatus()
        alert(
          status.connected
            ? '🤖 Robot connected!'
            : 'Robot server is running, but robot is disconnected.'
        )
    } catch {
      alert('❌ Cannot reach robot server.')
    }
  }}
>
  Test Robot
</button>