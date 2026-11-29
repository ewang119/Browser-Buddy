// Keep alarms available across worker/browser restarts without resetting the pet.
async function ensureBreakAlarm() {
  try {
    if (!await chrome.alarms.get('checkBreak')) {
      await chrome.alarms.create('checkBreak', { periodInMinutes: 1 });
    }
  } catch (error) {
    console.error('Failed to schedule break reminders:', error);
  }
}

void ensureBreakAlarm();
chrome.runtime.onInstalled.addListener(() => { void ensureBreakAlarm(); });
chrome.runtime.onStartup.addListener(() => { void ensureBreakAlarm(); });

// Run every minute
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'checkBreak') {
    chrome.storage.local.get(['petData'], (result) => {
      const petData = result.petData
      if (!petData) return

      const now = Date.now()

      // If break time has arrived and pet is not already on break
      if (!petData.isOnBreak && now >= petData.nextBreak) {
        // Change extension icon to alert the user
        chrome.action.setIcon({ path: 'warning.png' })

      }

      else {
        // Return icon to normal
        chrome.action.setIcon({ path: 'icon128.png' })
      }
    })
  }
})


chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'SET_ICON') {
    chrome.action.setIcon({ path: 'icon128.png' });
    sendResponse({ success: true }); // Optional, but recommended
  }

  return false;
});
