// Status a file route answers with when the API didn't hand over the file. Refusals keep their
// meaning (signed out, not allowed, not found); anything else is the API failing, so 502.
const PASSED_THROUGH = new Set([401, 403, 404]);

export const failedFileStatus = (upstreamStatus: number | undefined) =>
  upstreamStatus !== undefined && PASSED_THROUGH.has(upstreamStatus)
    ? upstreamStatus
    : 502;
