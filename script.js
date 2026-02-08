const tabs = document.querySelectorAll('.tab-button');
const panels = document.querySelectorAll('.tab-panel');

for (const tab of tabs) {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;

    tabs.forEach((t) => {
      t.classList.toggle('active', t === tab);
      t.setAttribute('aria-selected', String(t === tab));
    });

    panels.forEach((panel) => {
      const isActive = panel.id === target;
      panel.classList.toggle('active', isActive);
      panel.hidden = !isActive;
    });
  });
}

const tradeDate = document.getElementById('tradeDate');
const dateMessage = document.getElementById('selectedDateMessage');
tradeDate.addEventListener('change', () => {
  dateMessage.textContent = tradeDate.value
    ? `Trade date selected: ${tradeDate.value}`
    : 'No date selected yet.';
});

const tradeForm = document.getElementById('tradeForm');
tradeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  alert('Trade entry captured locally. Connect to backend/DB to persist data.');
  tradeForm.reset();
  dateMessage.textContent = 'No date selected yet.';
});

const positionSizeForm = document.getElementById('positionSizeForm');
const positionResult = document.getElementById('positionResult');

positionSizeForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const accountBalance = Number(document.getElementById('accountBalance').value);
  const riskPercent = Number(document.getElementById('riskPercent').value);
  const stopLossPips = Number(document.getElementById('stopLossPips').value);
  const pipValue = Number(document.getElementById('pipValue').value);

  if (!accountBalance || !riskPercent || !stopLossPips || !pipValue) {
    positionResult.textContent = 'Please enter all values greater than zero.';
    return;
  }

  const riskAmount = (accountBalance * riskPercent) / 100;
  const lots = riskAmount / (stopLossPips * pipValue);
  positionResult.textContent = `Risk Amount: $${riskAmount.toFixed(2)} | Position Size: ${lots.toFixed(2)} standard lots`;
});

const startRecord = document.getElementById('startRecord');
const stopRecord = document.getElementById('stopRecord');
const voiceStatus = document.getElementById('voiceStatus');
const voicePlayback = document.getElementById('voicePlayback');

let mediaRecorder;
let audioChunks = [];

startRecord.addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    voiceStatus.textContent = 'Voice recording is not supported on this browser.';
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const audioUrl = URL.createObjectURL(audioBlob);
      voicePlayback.src = audioUrl;
      voiceStatus.textContent = 'Voice note recorded. You can play it back below.';
    };

    mediaRecorder.start();
    startRecord.disabled = true;
    stopRecord.disabled = false;
    voiceStatus.textContent = 'Recording in progress...';
  } catch (error) {
    voiceStatus.textContent = 'Microphone access denied or unavailable.';
  }
});

stopRecord.addEventListener('click', () => {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  startRecord.disabled = false;
  stopRecord.disabled = true;
});
