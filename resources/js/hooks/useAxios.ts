import { useEffect, useState } from 'react'

type RequestState<T> =
    | { status: 'idle' | 'loading' | 'error' }
    | { status: 'success'; data: T }

export function useAxios<T>(
    request: (signal: AbortSignal) => Promise<T>,
    enabled: boolean,
    delayMs = 0,
): RequestState<T> {
    const [state, setState] = useState<RequestState<T>>({ status: 'idle' })

    useEffect(() => {
        if (!enabled) {
            setState({ status: 'idle' })
            return
        }

        const controller = new AbortController()
        setState({ status: 'loading' })
        const timer = window.setTimeout(async () => {
            try {
                const data = await request(controller.signal)
                if (!controller.signal.aborted) setState({ status: 'success', data })
            } catch {
                if (!controller.signal.aborted) setState({ status: 'error' })
            }
        }, delayMs)

        return () => {
            window.clearTimeout(timer)
            controller.abort()
        }
    }, [request, enabled, delayMs])

    return state
}
