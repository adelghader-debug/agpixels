// Photos of a client on her own screens, and closing a thread with a swipe.
import { openChat, threadOf } from './inbox.js';
import { openCheck } from './checkin.js';
import { openClient, putFloat } from './client.js';
import { shots, drag } from './x-g.js';

export const more = ({ tap }) => [
  ['More', 'Clients with a photo', [
    ['n-photo', 'Her page with her photo', 'Without a photo it is her first letter', () => { shots(); openClient('Maya', 'profile'); }, []],
    ['n-pcheck', 'The check-in with her photo', '', () => { shots(); openCheck('Maya'); }, []],
    ['n-pfloat', 'The chat button with her photo', 'It stays on top of her page', () => { shots(); openClient('Maya', 'progress'); putFloat({ free: true, x: 1, y: 0.6 }); }, []],
    ['n-passign', 'Coaches with a photo', 'Choosing her coach', () => { shots(); openClient('Maya', 'profile'); tap('Change coach'); }, []],
    ['n-pchat', 'A chat with her photo', '', () => { shots(); openChat('Maya'); }, []],
  ]],
  ['More', 'Closing a thread', [
    ['n-thswipe', 'Closing a thread with a swipe', 'It starts at the left edge, and the chat shows underneath', () => { threadOf('Maya', 3); drag(150); }, []],
  ]],
];
