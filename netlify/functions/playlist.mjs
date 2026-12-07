import { GET } from '../../api/playlist.js';

export default (req) => GET(req);
export const config = { path: '/api/playlist' };
