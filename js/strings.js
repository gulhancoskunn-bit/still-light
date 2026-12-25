/* Still Light · every word the app says. US English. No em dashes, no exclamation marks. */
(function () {
  'use strict';
  var SL = window.SL = window.SL || {};
  SL.S = {
    tagline: 'There is still light.',
    today: 'Today', tomorrow: 'Tomorrow', yesterday: 'Yesterday',
    done: 'Done', close: 'Close', undo: 'Undo', undone: 'Put back.', show: 'show', hide: 'hide', earlier: 'Earlier', later: 'Later', bringback: 'Bring back',
    'nav.today': 'Today', 'nav.days': 'Days', 'nav.keep': 'Keep', 'nav.money': 'Money', 'nav.settings': 'Settings',
    'seg.things': 'Things', 'seg.rhythms': 'Rhythms', 'seg.week': 'Week', 'seg.month': 'Month', 'seg.back': 'Back', 'seg.loose': 'Loose', 'seg.lists': 'Lists', 'seg.notes': 'Notes',

    /* sky */
    'sky.left': 'of light left.', 'sky.left.one': 'of light left. Enough for one thing.',
    'sky.first': 'First light', 'sky.first.sub': 'at {time}. Nothing is asked of you yet.',
    'sky.morning': 'Good morning.', 'sky.morning.name': 'Good morning, {name}.', 'sky.morning.sub': '{hours} of light. No rush.',
    'sky.lights': '{n} lights', 'sky.light1': '1 light', 'sky.lights.sub': 'in tonight\u2019s sky. You put them there.',
    'sky.clear': 'A clear sky', 'sky.clear.sub': 'tonight. That is a kind of day too.',
    'sky.overcast': 'Overcast', 'sky.overcast.sub': 'One thing is enough today.',
    'sky.tomorrow': 'Tomorrow', 'sky.tomorrow.sub': '{hours} of light, all unspent.', 'sky.tomorrow.some': '{hours} of light. {n} planned so far.',
    'sky.scrub.from': '{dur} from now.', 'sky.scrub.ago': '{dur} ago.', 'sky.scrub.now': 'Right now.', 'sky.scrub.after': '{dur} of light after it.',
    'sky.puthere': 'Put something here', 'sky.coach': 'Hold the sun and move it.',
    'sky.prev': 'The day before', 'sky.next': 'The day after',
    'sun.value': '{time}, {left} of light left',
    'band.left': '{dur} of light left', 'band.before': 'First light at {time}', 'band.night': 'Night',
    'away.big': 'You were away {n} days.', 'away.sub': 'Nothing is late.', 'away.ok': 'Begin again',
    'arc.notime': 'No time',

    /* today */
    'g.now': 'Now', 'g.next': 'Next', 'g.planned': 'Planned', 'g.whenever': 'Whenever today', 'g.wheneverDay': 'Whenever that day',
    'today.empty': 'Nothing planned. The light is yours.', 'today.hint': 'Hold the arc to place something at a time.',
    'day.empty': 'Nothing here yet.',
    'add.today': 'Add to today', 'add.day': 'Add to {day}',
    'in': 'in {dur}', 'left': '{dur} left', 'stay': 'Stay with this', from: 'from {day}',
    'done.count1': '1 done. It is in tonight\u2019s sky.', 'done.count': '{n} done. They are in tonight\u2019s sky.', 'done.night': '{n} done today.',
    'row.done': 'Done: {title}', 'row.undo': 'Not done: {title}', 'row.more': 'More for {title}',
    'size.s': 'small', 'size.m': 'medium', 'size.b': 'big',
    'say.done': 'Done. {n} lights today.', 'say.undone': 'Not done.', 'say.rhythm': '{name}, done. {n} of the last 28 days.',
    'to.today': 'Today', 'to.tomorrow': 'Tomorrow', 'to.pick': 'Pick a day or a time', 'to.keep': 'Keep for later', 'to.list': 'Put in a list', 'to.letgo': 'Let go',
    'toast.to.today': 'On today.', 'toast.to.tomorrow': 'Moved to tomorrow.', 'toast.to.keep': 'Resting in Keep.', 'toast.to.go': 'Let go.', 'toast.to.list': 'In {list}.', 'toast.to.note': 'Now a note.', 'toast.to.bill': 'Now a bill. Add the amount in Money.',
    'toast.open.tomorrow': 'Moved to tomorrow. Nothing is late.', 'toast.open.keep': 'Resting in Keep.', 'toast.open.go': 'Let go.',
    'toast.placed': 'Placed at {time}.', 'toast.untimed': 'Time removed.', 'toast.moved': 'Moved to {day}.', 'toast.gone': 'Let go.',
    'bill.today': 'Bill due today', 'bill.due': 'Bill due', 'bill.pay': 'Mark paid', 'bill.unpay': 'Undo', 'bill.pay.aria': 'Mark {name} paid', 'bill.unpay.aria': 'Mark {name} not paid',

    /* night */
    'night.tonight': 'Tonight', 'night.feel': 'How was the light today?', 'night.feel.past': 'How the light was',
    'feel.bright': 'Bright', 'feel.fair': 'Fair', 'feel.hazy': 'Hazy', 'feel.heavy': 'Heavy',
    'night.line': 'A line about today', 'night.line.past': 'A line about that day', 'night.ph': 'Anything. Or nothing.',
    'night.open': 'Still open', 'night.open.say': '{n} things did not happen. Nothing is late.', 'night.open.one': 'One thing did not happen. Nothing is late.',
    'night.quiet': 'A quiet sky. That is a kind of day too.', 'night.did': 'What you did', 'night.focus': '{dur} of focus', 'night.focused': 'Focus', 'night.wasoc': 'It was an overcast day',

    /* overcast */
    'oc.btn': 'Overcast', 'oc.clear': 'Let it clear', 'oc.cleared': 'Clearing.', 'oc.one': 'The one thing', 'oc.which': 'Which one thing?', 'oc.none': 'Nothing today',
    'oc.nothing': 'Nothing today. That is allowed.', 'oc.change': 'Choose another', 'oc.small': 'Kept small', 'oc.rest': 'Everything else is resting. It will be here when it clears.',

    /* rhythms */
    'part.morning': 'Morning', 'part.midday': 'Midday', 'part.evening': 'Evening', 'part.any': 'Any time',
    'rh.empty': 'No rhythms yet. Start with one that takes two minutes.', 'rh.add': 'Add a rhythm', 'rh.none.today': 'No rhythms set for this day.',
    'rh.moons': 'Each moon is lit by the last 28 days. It dims slowly. It never breaks.',
    'moon.of': '{n} of 28', 'moon.title': 'Done on {n} of the last 28 days',
    're.label': 'Rhythm', 're.title': 'A rhythm', 're.name': 'Name', 're.ph': 'Something small, like Meds', 're.when': 'When', 're.days': 'Days',
    're.overcast': 'Even on overcast days', 're.overcast.sub': 'Up to three stay on a low day.',

    /* focus */
    'focus.name': 'A small sunset', 'focus.any': 'Whatever is in front of you', 'focus.len': 'How long', 'focus.howlong': 'How long?', 'focus.minutes': 'minutes', 'focus.other': 'other',
    'focus.begin': 'Begin', 'focus.keep': 'Keep the app open. It cannot ring from the background.',
    'focus.pause': 'Pause', 'focus.resume': 'Go on', 'focus.add5': 'Add 5', 'focus.stop': 'Stop here', 'focus.paused': 'paused', 'focus.added': 'Five more minutes.', 'focus.left': '{time} left',
    'focus.done': '{n} minutes. That light is banked.', 'focus.stopped': 'Stopped at {n} {unit}. That counts.',
    'focus.tick': 'Done with it', 'focus.keepit': 'Not finished, and that is fine', 'focus.again': 'Again',

    /* days */
    'wk.this': 'This week', 'wk.next': 'Next week', 'wk.last': 'Last week', 'wk.of': 'Week of {day}', 'wk.open': 'open', 'wk.dayopen': 'Left open.',
    'wk.empty': 'A wide open week. Leave it that way if you like.', 'wk.notthis': '{n} waiting in Keep. Bring one in?', 'wk.add': 'Add', 'wk.night': 'That night', 'wk.opennight': 'Open that night',
    'mo.this': 'This month', 'mo.open': 'Open this day', 'mo.key': 'A fuller sun is a fuller day. A square is a bill. Past days show the lights you made.',
    'back.title': 'Back', 'back.today': 'Back to today', 'back.empty': 'Your first night will appear here tonight. There is nothing to catch up on.',
    'back.last': 'Last night', 'back.nonote': 'No line written. The lights say enough.', 'back.month': 'This month in nights', 'back.month.count': '{nights} nights · {lights} lights',
    'back.year': 'The year in light', 'back.year.hint': 'Each strip is one night. Run a finger across it.', 'back.year.aria': 'The last 365 nights: {lights} lights over {nights} nights',
    'back.quietkey': 'Quiet', 'back.totals': 'The last twelve months: {lights} lights, {hours} hours of focus, {nights} nights written.', 'back.totals.short': '{lights} lights · {hours} h of focus', 'back.save': 'Save as a picture',
    'poster.title': 'My year in light', 'poster.totals': '{lights} lights · {hours} hours of focus · {nights} nights written', 'toast.poster': 'Saved as my-year-in-light.png',

    /* keep */
    'keep.lede': 'Put it down here. Decide later.',
    'loose.empty': 'Nothing loose. Clear head, or a quiet day.', 'loose.sort': 'Sort a few, one at a time', 'loose.add': 'Put something down',
    'sugg.today': 'Today?', 'sugg.tomorrow': 'Tomorrow?', 'sugg.groceries': 'Groceries?', 'sugg.bill': 'A bill?', 'sugg.note': 'A note?', 'sugg.rhythm': 'Today?',
    'sort.left': '{n} loose', 'sort.week': 'Later this week', 'sort.list': 'To do list', 'sort.skip': 'Not sure yet', 'sort.stop': 'Stop here', 'sort.done': 'Done for now. The rest can wait.', 'toast.sorted': 'Sorted.',
    'list.empty': 'Empty. Good.', 'list.add': 'Add to {name}', 'list.new': 'New list', 'list.menu': 'Change the list {name}', 'list.rename': 'Rename', 'list.remove': 'Remove this list. Its things go to Loose.', 'toast.list.gone': 'List removed. Its things are in Loose.',
    'toast.groceries': '{n} ticked off and cleared.',
    'note.all': 'All', 'note.mine': 'Mine', 'note.night': 'Night notes', 'note.filter': 'Which notes', 'note.new': 'New note', 'note.search': 'Search notes', 'note.untitled': 'Untitled',
    'note.empty': 'No notes yet. The night note on Today is a good first one.', 'note.none': 'Nothing matches that.', 'note.nightnote': 'Night note', 'note.edited': 'Edited {when}',
    'note.gone': 'That note is not here anymore.', 'note.pin': 'Pin', 'note.unpin': 'Unpin', 'note.title': 'Title', 'note.title.ph': 'Title', 'note.body': 'Note', 'note.body.ph': 'Write here.',

    /* money */
    'money.freeword': 'Free to spend', 'money.bills': 'Bills', 'money.pots': 'Pots', 'money.spent': 'Spent', 'money.hide': 'Hide amounts', 'money.show': 'Show amounts',
    'money.free': 'free to spend {until}. About {perday} a day.', 'money.until': 'until the {day}', 'money.free.aria': '{amount} free to spend',
    'money.noin': 'Add what comes in this month, and this becomes one honest number.', 'money.addin': 'Add money in',
    'money.under': '{amount} under', 'money.tight': 'The month is tight. That is information, not a verdict.',
    'money.how': 'How this is worked out', 'money.estimate': 'An estimate from what you entered here. Not connected to a bank.', 'money.onday': 'the {day}',
    'rc.in': 'Money in this month', 'rc.bills': 'Bills this month', 'rc.pots': 'Pots', 'rc.spent': 'Spent so far', 'rc.free': 'Free to spend',
    'money.chart.cap': 'The light left in {month}. Touch it to look ahead.', 'money.chart.aria': 'Money left through the month, stepping down at each bill', 'money.after': 'after {name}', 'money.ifnothing': 'if nothing else is spent',
    'money.bills.left': '{n} left, {amount}', 'money.bills.done': 'All paid this month', 'money.bills.empty': 'No bills here yet. Add the ones that repeat, once.', 'money.bills.other': '{n} more not due this month.', 'money.addbill': 'Add a bill',
    'bill.monthly': 'due the {day}', 'bill.weekly': 'every {day}', 'bill.yearly': 'every year, {day}', 'bill.once': 'once, {day}', 'bill.paidon': 'paid {day}',
    'money.pots.sum': '{amount} set aside', 'money.pots.empty': 'A pot is money you set aside each month: tax, a trip, a rainy day.', 'money.addpot': 'Add a pot', 'pot.of': '{saved} of {goal}',
    'money.spent.sum': '{amount} in {month}', 'money.spend.ph': '12 coffee', 'money.spend.aria': 'Log something spent, like 12 coffee', 'money.spend.need': 'Start with the amount, like 12 coffee.', 'money.spent.empty': 'Nothing logged. Type an amount and a word.', 'money.something': 'Something',
    'toast.spent': '{amount} logged.',
    'me.ins': 'Money in', 'me.bills': 'A bill', 'me.pots': 'A pot', 'me.spent': 'Spent', 'me.ins.ph': 'Paycheck', 'me.bills.ph': 'Rent', 'me.pots.ph': 'Rainy day', 'me.spent.ph': 'Coffee',
    'me.name': 'Name', 'me.amount': 'Amount', 'me.monthly': 'Each month', 'me.goal': 'Goal', 'me.saved': 'Saved so far', 'me.dom': 'Day of month', 'me.dow': 'Day', 'me.date': 'Date', 'me.day': 'Day',

    /* capture */
    'cap.open': 'Put something down', 'cap.title': 'Put it down.', 'cap.ph': 'milk and eggs, call mom tomorrow 3pm, rent 950 on the 1st', 'cap.mic': 'Commas make separate things. Your keyboard\u2019s mic works here too.',
    'cap.later': 'Anything unclear waits in Keep.', 'cap.keep0': 'Keep', 'cap.keep1': 'Keep 1 thing', 'cap.keepn': 'Keep {n} things', 'cap.change': '{title} goes to {dest}. Change',
    'cap.kept': '{n} kept.', 'cap.kept1': 'Kept: {dest}.', 'cap.onarc': '{n} on today\u2019s arc.', 'cap.at': 'For {day}, {time}',
    'dest.loose': 'Loose', 'dest.note': 'A note', 'dest.bill': 'A bill · the {day}', 'dest.spent': 'Spent · {amount}', 'dest.rhythm': 'A rhythm',
    'rep.never': 'never', 'rep.day': 'every day', 'rep.weekdays': 'weekdays', 'rep.week': 'every week', 'rep.month': 'every month', 'rep.year': 'every year', 'rep.once': 'once',

    /* editor */
    'ed.label': 'A thing', 'ed.title': 'Title', 'ed.title.ph': 'What is it?', 'ed.when': 'When', 'ed.pick': 'Pick a day', 'ed.noday': 'No day',  'rescue.title': 'Still Light could not open your planner.', 'rescue.say': 'Your data is still on this device. Try again first. You can also save it as a file now, or open a backup.',
    'rescue.open.title': 'Still Light could not open your planner.', 'rescue.open.say': 'The browser did not hand it over this time. It is usually there on the next try. If it is not, open a backup file.',
    'rescue.again': 'Try again', 'rescue.save': 'Save my data as a file', 'rescue.open': 'Open a backup',
   'rep.ask': '{title} repeats.', 'rep.just': 'Just this day', 'rep.all': 'All of them',
    'ed.time': 'Time', 'ed.time.ph': '3 pm', 'ed.notime': 'No time',
    'ed.long': 'How long', 'ed.other': 'other', 'ed.size': 'Size', 'ed.repeats': 'Repeats', 'ed.list': 'List', 'ed.nolist': 'none',
    'ed.matters': 'Matters', 'ed.matters.sub': 'Up to three a day.', 'ed.three': 'Three is the limit, on purpose. Swap one?', 'ed.swap': 'Instead of: {title}', 'ed.keep3': 'Keep these three',
    'ed.note': 'Note', 'ed.note.ph': 'A note, if it helps.', 'ed.from': 'from {day}', 'ed.done': 'done',

    /* settings */
    'set.back': 'Settings', 'set.day': 'Your day', 'set.start': 'My day begins', 'set.doneby': 'I want to be done by', 'set.doneby.sub': 'After that, nothing more is asked of you.', 'set.earlier': '15 minutes earlier', 'set.later': '15 minutes later',
    'set.name': 'Name', 'set.name.ph': 'optional', 'set.week': 'Week starts on', 'set.currency': 'Currency sign', 'set.curafter': 'Sign after the amount',
    'set.look': 'Appearance', 'set.appearance': 'Light and dark', 'set.follow': 'Follow my day', 'set.light': 'Always light', 'set.dark': 'Always dark', 'set.size': 'Text size',
    'set.calm': 'Calm motion', 'set.calm.sub': 'No travel, no springs. Things simply appear.',
    'set.sound': 'Sound and touch', 'set.sounds': 'Soft sounds', 'set.sounds.sub': 'A note when you finish something.', 'set.haptics': 'A small tap', 'set.haptics.sub': 'Only where the browser supports it.',
    'set.places': 'Places', 'set.backup': 'Backup', 'set.backup.say': 'Everything lives on this device. A backup file is how you move it or keep it safe.', 'set.backup.save': 'Save a backup file', 'set.backup.open': 'Open a backup file',
    'set.backup.last': 'Last backup: {day}.', 'set.backup.never': 'No backup saved yet.',
    'set.examples': 'Examples', 'set.ex.clear': 'Clear the examples', 'set.ex.load': 'Show me a lived-in example', 'toast.ex.cleared': 'Examples cleared. Yours are untouched.', 'toast.ex.loaded': 'Example loaded.',
    'set.more': 'More', 'set.install': 'Install on this device', 'set.erase': 'Erase everything', 'set.erase.ask': 'Erase the whole planner on this device? This cannot be undone.', 'set.erase.no': 'No, keep it', 'set.erase.backup': 'Save a backup first', 'set.erase.yes': 'Yes, erase everything',
    'toast.backup': 'Saved {name}.', 'backup.bad': 'That file is not a Still Light backup.', 'backup.ask': 'This backup has {things} things and {nights} nights, saved {day}. Replace what is here?', 'backup.no': 'No, keep what is here', 'backup.yes': 'Yes, replace it', 'backup.done': 'Backup opened.',
    'backup.nudge': 'It has been a while since a backup. Two taps.', 'backup.nudge.go': 'Back up',
    'store.fail': 'This browser is not letting Still Light save. Use a backup file, or leave private mode.', 'demo.note': 'This is the example planner. Nothing you change here is saved.',
    'sw.new': 'A new version is ready.', 'sw.reload': 'Load it',
    'how.title': 'How it works',
    'how.items': [
      ['The arc', 'The sun travels from the time your day begins to the time you want to be done. What you plan sits on its path.'],
      ['Hold the sun', 'Drag it to see any hour before it arrives. Let go and it swings back to now.'],
      ['Lights', 'Each thing you finish rises into the sky. After done-by, they are tonight\u2019s stars. Nothing can break, because nothing is counted against you.'],
      ['Overcast', 'On a low day, pull the sky down. The list becomes one thing. Everything else rests.'],
      ['Moons', 'A rhythm\u2019s moon is lit by the last 28 days. It dims slowly and never resets to zero overnight.'],
      ['Free to spend', 'Money in, minus bills, pots and what you spent. One number, and how much light is left in the month.']
    ],
    'lim.title': 'Honest limits',
    'lim.items': [
      'No account and no sync. Your planner lives on this device only.',
      'To move it or protect it, save a backup file in Settings and open it on the other device.',
      'No reminders and no notifications.',
      'Clearing this browser\u2019s data erases the planner, unless you saved a backup.',
      'On iPhone and iPad, the Home Screen app keeps its own storage, separate from Safari. Add it to the Home Screen first.',
      'Safari may clear the data of a site that is not on the Home Screen after about a week without use. On the Home Screen it is kept. A backup file is the only sure copy.',
      'The focus chime only plays while the app is open.',
      'The small tap on finishing something works on Android, not on iPhone.',
      'Money is an estimate from what you type. It is not connected to a bank.',
      'English only, for now.',
      'This is a planner, not a medical tool.',
      'Made by digitalpaperZey. Not affiliated with Apple, Google or Microsoft.'
    ],
    'keys.title': 'Keys',
    'keys.items': [['N', 'Put something down'], ['/', 'The same'], ['1 2 3 4', 'Today, Days, Keep, Money'], ['T', 'Today'], ['F', 'Stay with what is now'], ['O', 'Overcast, and back'], ['← →', 'Move the sun 15 minutes, when it is in focus'], ['Home', 'Let the sun go back to now'], ['Space', 'Tick the row in focus'], ['Esc', 'Close'], ['?', 'This list']],
    'about.title': 'About', 'about.1': 'Still Light is a planner that shows you the day you have left. It is undated, so it never expires.', 'about.2': 'Missed a week? Nothing is late.',
    'about.3': 'Fonts: Fraunces and Manrope, under the SIL Open Font License. No tracking of any kind. Nothing leaves this device.', 'about.version': 'Version {v}',

    /* first run */
    'w.label': 'Welcome', 'w.begin': 'Begin', 'w.start': 'When does your day usually begin?', 'w.doneby': 'And when do you want to be done?',
    'w.day.sub': 'After that, nothing more is asked of you. You can change these any time.', 'w.day.ok': 'That is my day',
    'w.name': 'What should we call you?', 'w.next': 'Go on', 'w.skip': 'Skip',
    'w.one': 'Put one thing in today. Small is good.', 'w.one.ph': 'call mom at 3', 'w.put': 'Put it down',
    'w.idea': 'That is the whole idea.', 'w.idea.sub': 'Put things down. The sky keeps the time.', 'w.clear': 'Start with a clear sky', 'w.example': 'Show me a lived-in example',
    'ins.title': 'Add Still Light to your Home Screen first.', 'ins.say': 'It gets its own space there, and your planner stays put. In a Safari tab, Safari may clear a site you have not opened for about a week.',
    'ins.1a': 'Tap', 'ins.1b': 'in Safari\u2019s bar.', 'ins.2': 'Choose Add to Home Screen.', 'ins.3': 'Open Still Light from the new icon.', 'ins.skip': 'Continue in the browser'
  };
})();
