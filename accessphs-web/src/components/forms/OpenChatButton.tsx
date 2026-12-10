'use client'

export function OpenChatButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event('aphs:open-chat'))}
      className="mt-1 block min-h-11 font-semibold text-ink underline underline-offset-4"
    >
      Open the chat
    </button>
  )
}
