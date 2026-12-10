/**
 * The back office can be served under a sub-path (e.g. https://test.naitalk.com/admin) by building with
 * NEXT_PUBLIC_BASE_PATH=/admin. Next adds it to <Link>, redirect() and router calls on its own; plain
 * <form action>, <a href> and <Image src="/…"> need it added with this helper.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
export const withBase = (path: string) => `${BASE_PATH}${path}`
