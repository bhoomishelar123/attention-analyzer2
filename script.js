// ---------------- HISTORY STORAGE ----------------
let historyData = [];

// ---------------- MAIN FUNCTION ----------------
function analyzeText() {
  let text = document.getElementById("inputText").value.trim();

  if (!text) {
    alert("Please enter some text!");
    return;
  }

  let words = text.split(/\s+/);
  let sentences = text.split(/[.!?]/).filter(s => s.trim().length > 0);

  let suggestions = [];
  let highlighted = "";
  let score = 0;

  // ---------------- LOADER ----------------
  let loader = document.getElementById("loaderContainer");
  let progressBar = document.getElementById("progress");

  loader.style.display = "block";
  document.getElementById("result").classList.remove("show");

  let progress = 0;

  let interval = setInterval(() => {
    progress += Math.random() * 15;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
    }
    progressBar.style.width = progress + "%";
  }, 200);

  // ---------------- MAIN LOGIC ----------------
  setTimeout(() => {
    try {

      // ---------- BASIC ----------
      let totalWords = words.length;
      let totalSentences = sentences.length || 1;
      let avgSentenceLength = totalWords / totalSentences;

      // ---------- HOOK ----------
      let firstLine = words.slice(0, 8).join(" ").toLowerCase();
      let hookWords = ["you", "your", "now", "free", "secret", "instant", "why", "how", "best"];

      let hookScore = 0;
      hookWords.forEach(word => {
        if (firstLine.includes(word)) hookScore += 3;
      });

      if (firstLine.includes("?")) hookScore += 5;
      hookScore = Math.min(20, hookScore);

      if (hookScore < 10) {
        suggestions.push("💡 Start with a stronger hook (question or bold statement).");
      }

      // ---------- READABILITY ----------
      let readabilityScore = 20;

      if (avgSentenceLength > 20) {
        readabilityScore -= 10;
        suggestions.push("💡 Sentences are too long. Keep them shorter.");
      }

      if (avgSentenceLength < 8) {
        readabilityScore -= 5;
        suggestions.push("💡 Sentences are too short. Add more meaning.");
      }

      // ---------- ENGAGEMENT ----------
      let engagementWords = ["you", "free", "now", "limited", "exclusive", "easy", "guaranteed"];
      let engagementCount = 0;

      words.forEach(word => {
        if (engagementWords.includes(word.toLowerCase())) {
          engagementCount++;
        }
      });

      let engagementScore = Math.min(20, engagementCount * 3);

      if (engagementCount < 3) {
        suggestions.push("💡 Add engaging words like 'you', 'free', 'limited'.");
      }

      // ---------- LENGTH ----------
      let lengthScore = 20;

      if (totalWords > 150) {
        lengthScore -= 10;
        suggestions.push("💡 Content is too long. Shorten it.");
      }

      if (totalWords < 30) {
        lengthScore -= 5;
        suggestions.push("💡 Content is too short. Add more value.");
      }

      // ---------- REPETITION ----------
      let wordFrequency = {};
      words.forEach(word => {
        word = word.toLowerCase();
        wordFrequency[word] = (wordFrequency[word] || 0) + 1;
      });

      let repetitionPenalty = 0;
      for (let word in wordFrequency) {
        if (wordFrequency[word] > 5) repetitionPenalty += 2;
      }

      let repetitionScore = Math.max(0, 20 - repetitionPenalty);

      if (repetitionPenalty > 5) {
        suggestions.push("💡 Avoid repeating words too often.");
      }

      // ---------- WEAK SENTENCES ----------
      let weakSentences = sentences.filter(s =>
        s.length > 120 || s.split(" ").length > 25
      ).length;

      /* ---------- ADVANCED METRICS ---------- */

      let sentenceLengths = sentences.map(s => s.split(" ").length);
      let variation = Math.max(...sentenceLengths) - Math.min(...sentenceLengths);

      let powerWords = ["you", "now", "free", "because", "instantly", "secret", "easy", "proven", "guaranteed"];
      let powerCount = 0;

      words.forEach(word => {
        if (powerWords.includes(word.toLowerCase())) {
          powerCount++;
        }
      });

      let firstSentence = sentences[0] ? sentences[0].toLowerCase() : "";
      let strongHook = firstSentence.includes("?") || firstSentence.includes("you") || firstSentence.length < 80;

      let consistentStructure = variation > 5;

      /* ================== ULTRA SMART SCORING ================== */

      let baseScore = 0;

      // HOOK
      baseScore += strongHook ? 18 : 8;

      // READABILITY
      if (avgSentenceLength >= 10 && avgSentenceLength <= 18) baseScore += 18;
      else if (avgSentenceLength < 8) baseScore += 10;
      else baseScore += 6;

      // ENGAGEMENT
      if (powerCount >= 5) baseScore += 20;
      else if (powerCount >= 3) baseScore += 15;
      else if (powerCount >= 1) baseScore += 8;
      else baseScore += 3;

      // STRUCTURE
      baseScore += consistentStructure ? 15 : 5;

      // LENGTH
      if (totalWords >= 40 && totalWords <= 120) baseScore += 15;
      else if (totalWords < 25) baseScore += 6;
      else baseScore += 10;

      // REPETITION
      if (repetitionPenalty < 5) baseScore += 10;
      else if (repetitionPenalty < 10) baseScore += 6;
      else baseScore += 3;

      // PENALTIES
      if (weakSentences > sentences.length * 0.4) baseScore -= 15;
      if (engagementCount === 0) baseScore -= 10;

      // RANDOMNESS
      let randomVariance = Math.floor(Math.random() * 6) - 3;
      if (baseScore > 80 || baseScore < 40) {
        randomVariance = Math.floor(randomVariance / 2);
      }

      score = Math.round(baseScore + randomVariance);
      score = Math.max(20, Math.min(100, score));

     /* ---------- IMPROVED HIGHLIGHTING ---------- */

let highlightWords = ["you", "free", "now", "limited", "exclusive", "easy", "guaranteed"];
let weakWords = ["very", "many", "things", "stuff", "important", "good", "bad"];

sentences.forEach(sentence => {
  let s = sentence.trim();
  if (!s) return;

  let wordCount = s.split(" ").length;
  let lower = s.toLowerCase();

  let hasStrong = highlightWords.some(word => lower.includes(word));
  let hasWeakWord = weakWords.some(word => lower.includes(word));

  let isLong = wordCount > 20 || s.length > 100;
  let isShort = wordCount < 5;

  // 🔴 WEAK CONDITIONS (more aggressive now)
  if (isLong || hasWeakWord || (!hasStrong && !s.includes("?") && !s.includes("!"))) {
    highlighted += `<span class="weak" onclick="improveSentence(this)">${s}.</span> `;
  }
  // 🟢 STRONG CONDITIONS
  else if (hasStrong || s.includes("?") || s.includes("!")) {
    highlighted += `<span class="strong">${s}.</span> `;
  }
  // ⚪ NORMAL
  else {
    highlighted += `<span>${s}.</span> `;
  }
});
      // ---------- HISTORY ----------
      historyData.unshift({ text, score });
      if (historyData.length > 5) historyData.pop();
      renderHistory();

      // ---------- FEEDBACK ----------
      let feedback =
        score > 85 ? "🔥 Excellent!" :
        score > 70 ? "👍 Good job!" :
        score > 55 ? "⚠ Needs improvement." :
        "🚨 Low engagement.";

      if (suggestions.length === 0) {
        suggestions.push("🚀 Great content!");
      }

      // ---------- LOADER END ----------
      clearInterval(interval);
      progressBar.style.width = "100%";

      setTimeout(() => {
        loader.style.display = "none";

        let resultBox = document.getElementById("result");
        resultBox.style.display = "block";

        setTimeout(() => {
          resultBox.classList.add("show");
        }, 50);

        document.getElementById("score").innerText =
          "Attention Score: " + score + "/100\n" + feedback;

        document.getElementById("highlightedText").innerHTML = highlighted;
let smartSuggestions = generateSuggestions({
  hookScore,
  avgSentenceLength,
  engagementCount,
  totalWords,
  repetitionPenalty,
  consistentStructure,
  powerCount
});

document.getElementById("suggestions").innerHTML =
  "<h3>Suggestions:</h3><ul>" +
  smartSuggestions.map(s => `<li>${s}</li>`).join("") +
  "</ul>";
          "<h3>Suggestions:</h3><ul>" +
          suggestions.map(s => `<li>${s}</li>`).join("") +
          "</ul>";

      }, 500);

    } catch (error) {
      console.error(error);
      loader.style.display = "none";
      alert("Error occurred. Check console.");
    }

  }, 1500);
}

// ---------------- RESET ----------------
function resetAnalyzer() {
  document.getElementById("inputText").value = "";
  document.getElementById("result").style.display = "none";
  document.getElementById("result").classList.remove("show");
  document.getElementById("loaderContainer").style.display = "none";
  document.getElementById("progress").style.width = "0%";
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------------- HISTORY ----------------
function renderHistory() {
  let historyList = document.getElementById("historyList");
  if (!historyList) return;

  historyList.innerHTML = historyData.map((item, index) => `
    <div class="history-item" onclick="loadHistory(${index})">
      <div class="history-score">Score: ${item.score}/100</div>
      <div class="history-text">${item.text.substring(0, 80)}...</div>
    </div>
  `).join("");
}

function loadHistory(index) {
  let item = historyData[index];
  document.getElementById("inputText").value = item.text;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function improveSentence(element) {
  let text = element.innerText;

  // 🔥 Simple AI-like improvements
  let improved = text;

  // Replace weak words
  improved = improved.replace(/\bvery\b/gi, "");
  improved = improved.replace(/\bthings\b/gi, "strategies");
  improved = improved.replace(/\bgood\b/gi, "effective");
  improved = improved.replace(/\bbad\b/gi, "ineffective");

  // Add engagement words if missing
  if (!improved.toLowerCase().includes("you")) {
    improved = "You should know this: " + improved;
  }

  // Shorten long sentences
  if (improved.split(" ").length > 20) {
    improved = improved.split(" ").slice(0, 18).join(" ") + "...";
  }

  // Add power ending
  if (!improved.includes("!")) {
    improved += " 🚀";
  }

  // Update UI
  element.innerText = improved;

  // Change color to strong
  element.classList.remove("weak");
  element.classList.add("strong");
}

function generateSuggestions(data) {
  let suggestions = [];

  // 🎯 Hook suggestions
  if (data.hookScore < 10) {
    suggestions.push("🔥 Your opening doesn’t grab attention instantly. Try starting with a bold question or a surprising statement.");
    suggestions.push("💡 Add curiosity in the first line—make the reader feel like they *must* continue reading.");
  } else {
    suggestions.push("✅ Your hook is strong. You can make it even sharper by adding urgency like 'right now' or 'don’t miss this'.");
  }

  // 📖 Readability
  if (data.avgSentenceLength > 20) {
    suggestions.push("✂️ Break long sentences into smaller chunks. Short sentences improve readability and keep users engaged.");
  } else if (data.avgSentenceLength < 8) {
    suggestions.push("🧠 Add a bit more depth to your sentences. Very short lines can feel less impactful.");
  } else {
    suggestions.push("📖 Your sentence length is well balanced. Keep this flow—it helps maintain attention.");
  }

  // ⚡ Engagement
  if (data.engagementCount < 3) {
    suggestions.push("💬 Your content feels less interactive. Use words like 'you', 'your', and 'now' to connect directly with readers.");
    suggestions.push("🎯 Add action-driven phrases like 'try this', 'start today', or 'don’t miss out'.");
  } else {
    suggestions.push("🚀 Good use of engaging words! Try adding emotional triggers to make it even stronger.");
  }

  // 📏 Length
  if (data.totalWords > 150) {
    suggestions.push("📉 Your content is slightly long. Trim unnecessary words to keep attention till the end.");
  } else if (data.totalWords < 30) {
    suggestions.push("📈 Expand your content with useful insights or examples to increase value.");
  } else {
    suggestions.push("📏 Content length is good. It’s easy to consume and not overwhelming.");
  }

  // 🔁 Repetition
  if (data.repetitionPenalty > 5) {
    suggestions.push("🔁 You’re repeating some words frequently. Try using synonyms to make content smoother.");
  } else {
    suggestions.push("✨ Good vocabulary variation. This makes your content feel more natural.");
  }

  // 🧠 Structure
  if (!data.consistentStructure) {
    suggestions.push("🧱 Your sentence structure feels repetitive. Mix short and long sentences for better rhythm.");
  } else {
    suggestions.push("🎵 Nice variation in sentence structure. It keeps the reader engaged.");
  }

  // 💥 Power words
  if (data.powerCount < 3) {
    suggestions.push("💥 Add more power words like 'instant', 'proven', 'secret' to boost impact.");
  } else {
    suggestions.push("⚡ Strong use of power words! This increases attention and persuasion.");
  }

  // 🎲 Shuffle suggestions (VERY IMPORTANT)
  suggestions = suggestions.sort(() => Math.random() - 0.5);

  // Return top 6–8 suggestions
  return suggestions.slice(0, Math.floor(Math.random() * 3) + 6);
}