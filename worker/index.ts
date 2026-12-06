import { handleApiRequest, type ApiEnv } from './api'

export interface Env extends ApiEnv {
  ASSETS: Fetcher
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const apiResponse = await handleApiRequest(request, env)
    if (apiResponse) {
      return apiResponse
    }

    return env.ASSETS.fetch(request)
  },
}
