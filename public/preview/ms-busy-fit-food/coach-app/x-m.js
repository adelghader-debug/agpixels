// Screens that were still missing.
import { openClient } from './client.js';
import { cn } from './cnutri.js';
import { by } from './roster.js';
import { paint } from './kit.js';

const settings = (n, o = {}) => { openClient(n, 'nutrition'); Object.assign(cn(by(n)).set, o); paint(); };
export const more = ({ spot, tap, type, hold, see }) => [
  ['More', 'Food and period, the rest', [
    ['m-set-rem', 'Reminder times', 'Two log reminders a day, each with its own time', () => { settings('Maya'); tap('Tracker settings'); tap('Twice a day'); see('Log reminders'); }, [294]],
    ['m-set-also', 'What counts as on plan', 'Foods the coach is fine with', () => { settings('Priya', { also: ['Masala chai with 2% milk', 'Boiled egg'] }); tap('Tracker settings'); see('Counts as on plan'); }, [294]],
    ['m-set-pick', 'Choosing those foods', '', () => { settings('Priya', { also: ['Masala chai with 2% milk'] }); tap('Tracker settings'); tap('Add a food'); }, [294]],
    ['m-set-bell', 'Food notifications for one client', 'One switch for all of them', () => { settings('Maya'); tap('Tracker settings'); see('Nutrition notifications', 300); }, [294]],
    ['m-day-talk', 'Talking points in the daily view', 'With a line about food and one about the cycle', () => { openClient('Maya', 'daily'); tap('Previous day'); see('Talking points'); }, [296, 338]],
    ['m-set-text', 'The words of a notification', 'The coach can change every text. It counts for all clients.', () => { settings('Maya'); tap('Tracker settings'); tap('Edit the texts'); }, [294]],
    ['m-set-text2', 'A text was changed', '', () => { settings('Maya'); tap('Tracker settings'); tap('Edit the texts'); type('Log reminder', 'Lunch time! Did you log it yet?'); }, [294]],
  ]],
];
