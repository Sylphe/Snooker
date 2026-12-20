// Voice input only changes the current draft after explicit confirmation.
export function installVoiceScore84({capture, apply}) {
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-logging84-voice]");
    if (!button) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { alert("Speech input is unavailable. Use the score pad instead."); return; }
    const context = capture();
    const recognition = new Recognition();
    recognition.lang = "en-GB";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    button.disabled = true;
    recognition.onresult = event => {
      const heard = event.results[0][0].transcript.trim();
      const value = spokenNumber84(heard);
      if (!/^\d+(?:\.\d+)?$/.test(value)) { alert("Could not recognise a numeric score. Use the score pad or try again."); return; }
      if (confirm(`Use ${value} for ${context.field}? This will not save the score.`) && !apply(context, value)) alert("The entry changed while listening. Please try again.");
    };
    recognition.onerror = () => alert("Speech input failed. Use the score pad or try again.");
    recognition.onend = () => { button.disabled = false; };
    try { recognition.start(); } catch { button.disabled = false; alert("Speech input could not start. Use the score pad instead."); }
  });
}

export function spokenNumber84(text){
 const raw=text.toLowerCase().trim().replace(/^(score|break) +/,"");
 if(/^\d+(?:\.\d+)?$/.test(raw))return raw;
 const units="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
 const tens="zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
 const words=raw.replace(/-/g," ").split(/\s+/);
 let sum=0;
 if(words[0]==="one"&&words[1]==="hundred"){sum=100;words.splice(0,2);if(words[0]==="and")words.shift()}
 if(!words.length)return String(sum);
 if(words.length===1&&units.includes(words[0]))return String(sum+units.indexOf(words[0]));
 const n=tens.indexOf(words[0]),u=units.indexOf(words[1]);
 if(n>=2&&(words.length===1||words.length===2&&u>0&&u<10))return String(sum+10*n+Math.max(0,u));
 return "";
}
