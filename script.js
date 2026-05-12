// 1. HTMLにある必要なパーツをとってくる（準備体操）
const taskInput = document.getElementById('task-input');      // 宿題を入力する大きめの箱
const subjectSelect = document.getElementById('subject-select'); // 科目を選ぶ箱
const addBtn = document.getElementById('add-btn');            // 「クエスト追加」ボタン
const quickSelectContainer = document.getElementById('quick-select-container'); // クイック選択ボタンを入れる場所

// 全ての列（箱）の場所をとってくる
const lists = {
    kokugo: document.getElementById('list-kokugo'),
    sansu: document.getElementById('list-sansu'),
    syakai: document.getElementById('list-syakai'),
    rika: document.getElementById('list-rika'),
    keisan: document.getElementById('list-keisan'),
    kanji: document.getElementById('list-kanji'),
    koushu: document.getElementById('list-koushu'),
    done: document.getElementById('list-done')
};

// --- ここから追加：科目ごとの「よくある宿題」のリスト ---
const quickOptions = {
    kokugo: ["学①", "学②", "学③", "読む書くツール"],
    sansu: ["学①", "学②", "学③", "算数強化ツール"],
    syakai: ["学①", "学②", "学③"],
    rika: ["学①", "学②", "学③"],
    keisan: ["計算"],
    kanji: ["漢字"],
    koushu: ["国語やり直し・語句・漢字", "算数やり直し・計算", "社会やり直し・作業ノート", "理科やり直し・やり残し"]
};

// クイック選択ボタンを更新（こうしん）する命令
function updateQuickSelect() {
    const subject = subjectSelect.value;
    const options = quickOptions[subject] || [];

    // 今あるボタンを一度全部消す
    quickSelectContainer.innerHTML = "";

    // 選んだ科目のボタンを1つずつ作る
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.textContent = opt;
        btn.classList.add('quick-btn');
        // ボタンを押した時の動き
        btn.onclick = () => {
            if (taskInput.value !== "") {
                taskInput.value += "\n"; // 文字が入っていたら改行する
            }
            taskInput.value += opt; // 宿題の名前を書き込む
        };
        quickSelectContainer.appendChild(btn);
    });
}

// 科目を選えらび直した時に、ボタンも変（か）えるようにする
subjectSelect.addEventListener('change', updateQuickSelect);

// 最初（さいしょ）に一度だけボタンを作る
updateQuickSelect();
// --- ここまで追加 ---

// クエスト（宿題）を全部覚えておくためのリスト
let tasks = [];

// 💾 データをブラウザのノート（localStorage）に書き込む命令
function saveTasks() {
    localStorage.setItem('homework-tasks', JSON.stringify(tasks));
}

// 📖 ノートからデータを読み込む命令
function loadTasks() {
    const saved = localStorage.getItem('homework-tasks');
    if (saved) {
        tasks = JSON.parse(saved);
        // 保存されていた宿題を1つずつ画面に作る
        tasks.forEach(task => {
            createTaskCard(task);
        });
    }
}

// 2. 「クエスト追加！」ボタンを押したときの動き
addBtn.addEventListener('click', () => {
    const fullText = taskInput.value;
    const subject = subjectSelect.value;
    
    if (fullText.trim() === "") return;

    const lines = fullText.split(/\n/);

    lines.forEach(line => {
        const text = line.trim();
        if (text === "") return;

        const newTask = {
            id: Date.now() + Math.random(),
            text: text,
            status: subject,      // 最初の教科を覚えておく
            currentStatus: subject // 今いる場所
        };

        tasks.push(newTask);
        createTaskCard(newTask);
        saveTasks(); // 💾 保存する
    });

    taskInput.value = "";
});

// 3. 画面にクエストのカードを作る関数
function createTaskCard(task) {
    const card = document.createElement('div');
    card.classList.add('task-card');
    card.id = 'task-' + task.id;

    // カードの中身を作る
    updateCardUI(card, task);

    lists[task.currentStatus].appendChild(card);
}

// 4. カードの中のボタン（見た目）を更新する関数
function updateCardUI(card, task) {
    // 今いる場所によって、ボタンを出し分けるよ！
    let buttonsHtml = '';

    if (task.currentStatus === 'done') {
        // 「終わった！」にいるときは、もどすボタンと、消去ボタン！
        buttonsHtml = `
            <button onclick="moveTask(${task.id}, '${task.status}')" title="もどす">⬅️ もどす</button>
            <button onclick="deleteTask(${task.id})" style="color: red; font-weight: bold;">🗑️ 履歴から消す</button>
        `;
    } else {
        // それ以外の教科の列にいるときは、クリアボタンだけ！（消去ボタンは出さない）
        buttonsHtml = `
            <button onclick="moveTask(${task.id}, 'done')" title="終わった！">🎉 クリア！</button>
        `;
    }

    card.innerHTML = `
        <div style="font-weight: bold;">${task.text}</div>
        <div class="card-actions">
            ${buttonsHtml}
        </div>
    `;
}

// 5. カードを移動させる関数
function moveTask(taskId, newStatus) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // 今の場所から削除（HTML上）
    const card = document.getElementById('task-' + taskId);
    if (card && card.parentElement) {
        card.parentElement.removeChild(card);
    }

    // データの状態（今どこにいるか）を更新
    task.currentStatus = newStatus;

    // ボタンの見た目を作り直す
    updateCardUI(card, task);

    // 新しい場所の箱に追加する
    lists[newStatus].appendChild(card);

    saveTasks(); // 💾 保存する
}

// 6. カードをゴミ箱に捨てる関数
function deleteTask(taskId) {
    tasks = tasks.filter(t => t.id !== taskId);
    const card = document.getElementById('task-' + taskId);
    if (card) card.remove();
    saveTasks(); // 💾 保存する
}

// 🚀 最後に、保存されていたデータを読み込む
loadTasks();
