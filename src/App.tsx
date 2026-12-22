import * as Tooltip from '@radix-ui/react-tooltip'
import { Toaster } from 'sonner'
import { SignalBotRoot } from '@/components/bot/SignalBotRoot'
import { PortalHeader, PortalShell } from '@/components/portal/PortalShell'

export function App() {
  return (
    <Tooltip.Provider>
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-background">
        <PortalHeader />
        <div className="relative flex min-h-0 flex-1">
          <PortalShell />
          <SignalBotRoot />
        </div>
      </div>
      <Toaster position="bottom-right" richColors closeButton />
    </Tooltip.Provider>
  )
}

export default App
