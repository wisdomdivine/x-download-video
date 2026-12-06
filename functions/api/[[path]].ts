import { handleApiRequest, type ApiEnv } from '../../worker/api'

export const onRequest: PagesFunction<ApiEnv> = async (context) => {
  const apiResponse = await handleApiRequest(context.request, context.env)
  if (apiResponse) {
    return apiResponse
  }

  return new Response(JSON.stringify({ error: 'Not found' }), {
    status: 404,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
