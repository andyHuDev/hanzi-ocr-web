// 内置常用汉字词典示例（可扩展为完整 JSON 词库）
const HANZI_DICT = {
  "中": { pinyin: "zhōng / zhòng", meaning: "方位词，中心、中间；中国；适合；击中。", words: ["中国", "中文", "中间", "中心", "中奖"], sentence: "我每天都在学习中文。" },
  "国": { pinyin: "guó", meaning: "国家，邦国；代表国家的。", words: ["国家", "中国", "国际", "国民", "国旗"], sentence: "我们的国家越来越繁荣。" },
  "人": { pinyin: "rén", meaning: "能制造工具并使用工具进行劳动的高等动物；每人、一般人。", words: ["人民", "人类", "人才", "个人", "人生"], sentence: "公园里有很多人在散步。" },
  "大": { pinyin: "dà / dài", meaning: "面积、体积、容量、数量、强度、力量超过一般或超过所比较的对象。", words: ["大家", "大学", "大小", "强大", "大夫"], sentence: "大家一起努力完成了这个项目。" },
  "学": { pinyin: "xué", meaning: "效法，钻研知识，获得知识，读书。", words: ["学习", "学生", "学校", "科学", "大学"], sentence: "保持学习的好习惯非常重要。" },
  "生": { pinyin: "shēng", meaning: "一切可以发育的物体在一定条件下具有了最初的体积和重量，并能发展长大；活着。", words: ["生活", "学生", "生命", "生日", "发生"], sentence: "祝你生日快乐，生活幸福！" },
  "好": { pinyin: "hǎo / hào", meaning: "优点多的，使人满意的；友爱，和睦；喜爱。", words: ["好人", "美好", "好像", "爱好", "友好"], sentence: "今天天气真好，适合出去散步。" },
  "天": { pinyin: "tiān", meaning: "在地面以上的高空；太阳；季节；自然界。", words: ["天空", "天气", "今天", "每天", "天然"], sentence: "蓝蓝的天空上飘着几朵白云。" },
  "山": { pinyin: "shān", meaning: "地面形成的高耸的部分。", words: ["山峰", "山水", "爬山", "高山", "火山"], sentence: "周末我们去爬山看日出吧。" },
  "水": { pinyin: "shuǐ", meaning: "无色、无臭、透明的液体；河流。", words: ["水果", "喝水", "山水", "水平", "洪水"], sentence: "每天多喝水对身体有好处。" },
  "爱": { pinyin: "ài", meaning: "对人或事物有很深的感情；喜欢。", words: ["爱情", "爱好", "热爱", "可爱", "关爱"], sentence: "我非常热爱阅读和写作。" },
  "家": { pinyin: "jiā", meaning: "共同生活的眷属和他们所住的地方；家庭。", words: ["家庭", "大家", "国家", "回家", "专家"], sentence: "不管走多远，家永远是最温暖的地方。" }
};

// DOM 元素
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const charsEl = document.getElementById("recognized-chars");
const detailCard = document.getElementById("detail-card");
const detailChar = document.getElementById("detail-char");
const mdbgLink = document.getElementById("mdbg-link");
const zdicLink = document.getElementById("zdic-link");

// 手写板绘制逻辑与笔画记录
let drawing = false;
let strokes = [];
let currentStroke = null;

function initCanvas() {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  strokes = [];
  currentStroke = null;
}
initCanvas();

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: Math.round(((clientX - rect.left) / rect.width) * canvas.width),
    y: Math.round(((clientY - rect.top) / rect.height) * canvas.height)
  };
}

function startDraw(e) {
  drawing = true;
  const pos = getPos(e);
  currentStroke = [[pos.x], [pos.y], [Date.now()]];
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
  ctx.lineTo(pos.x + 0.1, pos.y + 0.1);
  ctx.stroke();
}

function moveDraw(e) {
  if (!drawing) return;
  e.preventDefault();
  const pos = getPos(e);
  if (currentStroke) {
    currentStroke[0].push(pos.x);
    currentStroke[1].push(pos.y);
    currentStroke[2].push(Date.now());
  }
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
}

function endDraw() {
  if (drawing && currentStroke) {
    strokes.push(currentStroke);
    currentStroke = null;
  }
  drawing = false;
}

canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mousemove", moveDraw);
canvas.addEventListener("mouseup", endDraw);
canvas.addEventListener("mouseleave", endDraw);
canvas.addEventListener("touchstart", startDraw, { passive: false });
canvas.addEventListener("touchmove", moveDraw, { passive: false });
canvas.addEventListener("touchend", endDraw);

document.getElementById("clear-btn").addEventListener("click", initCanvas);

// 标签切换
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const mode = tab.dataset.mode;
    document.getElementById("draw-area").classList.toggle("hidden", mode !== "draw");
    document.getElementById("upload-area").classList.toggle("hidden", mode !== "upload");
  });
});

// 图片上传预览
const fileInput = document.getElementById("file-input");
const previewImg = document.getElementById("preview-img");
const uploadLabel = document.getElementById("upload-label");
const recognizeImgBtn = document.getElementById("recognize-img-btn");

fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    previewImg.src = ev.target.result;
    previewImg.classList.remove("hidden");
    uploadLabel.classList.add("hidden");
    recognizeImgBtn.disabled = false;
  };
  reader.readAsDataURL(file);
});

// 专用于手写轨迹的高准确率识别（Google Input Tools 手写接口，失败时自动降级到 Tesseract）
async function recognizeHandwritingStrokes() {
  if (strokes.length === 0) {
    statusEl.textContent = "请先在手写板上写字 / Please draw a character first.";
    return;
  }
  statusEl.textContent = "正在识别手写轨迹... / Recognizing handwriting...";
  try {
    const res = await fetch("https://inputtools.google.com/request?itc=zh-t-i0-handwrit&app=demopage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        options: "enable_pre_space",
        requests: [{
          writing_guide: { writing_area_width: canvas.width, writing_area_height: canvas.height },
          ink: strokes,
          language: "zh_CN"
        }]
      })
    });
    const data = await res.json();
    if (data[0] === "SUCCESS" && data[1]?.[0]?.[1]?.length) {
      const candidates = data[1][0][1]
        .join("")
        .replace(/[^\u4e00-\u9fa5]/g, "")
        .split("");
      const unique = [...new Set(candidates)].slice(0, 8);
      if (unique.length > 0) {
        statusEl.textContent = `识别完成，共 ${unique.length} 个候选字 / Found ${unique.length} candidates:`;
        renderChars(unique);
        return;
      }
    }
  } catch (err) {
    console.warn("手写轨迹接口不可用，降级为本地 OCR：", err);
  }
  // 降级方案：使用 Tesseract 单字模式
  runOCR(canvas.toDataURL("image/png"), true);
}

// OCR 识别核心函数（用于图片上传或手写降级）
async function runOCR(imageSource, singleChar = false) {
  statusEl.textContent = "正在识别中... / Recognizing...";
  try {
    const result = await Tesseract.recognize(imageSource, "chi_sim", {
      tessedit_pageseg_mode: singleChar ? "10" : "3",
      logger: (m) => {
        if (m.status === "recognizing text") {
          statusEl.textContent = `识别进度 / Progress: ${Math.round(m.progress * 100)}%`;
        }
      }
    });
    const text = result.data.text.replace(/[^\u4e00-\u9fa5]/g, "");
    if (!text) {
      statusEl.textContent = "未识别到汉字，请重试 / No characters found, please try again.";
      charsEl.innerHTML = '<span class="placeholder">未识别到有效汉字 / No characters found</span>';
      detailCard.classList.add("hidden");
      return;
    }
    statusEl.textContent = `识别完成，共 ${text.length} 个汉字 / Recognized ${text.length} characters.`;
    renderChars([...new Set(text.split(""))]);
  } catch (err) {
    console.error(err);
    statusEl.textContent = "识别出错，请检查网络 / Recognition error, please check network.";
  }
}

function renderChars(chars) {
  charsEl.innerHTML = "";
  chars.forEach((ch, idx) => {
    const btn = document.createElement("button");
    btn.className = "char-chip" + (idx === 0 ? " active" : "");
    btn.textContent = ch;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".char-chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      showCharDetail(ch);
    });
    charsEl.appendChild(btn);
  });
  showCharDetail(chars[0]);
}

function showCharDetail(ch) {
  detailCard.classList.remove("hidden");
  detailChar.textContent = ch;
  mdbgLink.href = `https://www.mdbg.net/chinese/dictionary?page=worddict&wdrst=0&wdqb=${encodeURIComponent(ch)}`;
  zdicLink.href = `https://www.yellowbridge.com/chinese/dictionary.php?word=${encodeURIComponent(ch)}`;
}

document.getElementById("recognize-draw-btn").addEventListener("click", () => {
  recognizeHandwritingStrokes();
});

recognizeImgBtn.addEventListener("click", () => {
  if (previewImg.src) runOCR(previewImg.src);
});
