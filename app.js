const parentInput = document.getElementById('parentFolderName');
const rangeInput = document.getElementById('rangeInput');
const countInput = document.getElementById('subFolderCount');
const container = document.getElementById('subFolderInputsContainer');

// 初始化监听
init();

function init() {
    rangeInput.addEventListener('input', () => {
        countInput.value = rangeInput.value;
        updateSubInputs(rangeInput.value);
    });

    countInput.addEventListener('input', () => {
        let val = parseInt(countInput.value) || 0;
        if (val > 50) val = 50; 
        rangeInput.value = val > 20 ? 20 : val;
        updateSubInputs(val);
    });

    document.getElementById('btnConfirm').addEventListener('click', createFolders);
    document.getElementById('btnClose').addEventListener('click', () => window.close());
    document.getElementById('btnSave').addEventListener('click', savePreset);
    document.getElementById('btnImport').addEventListener('click', loadPreset);
}

function updateSubInputs(count) {
    count = parseInt(count);
    const currentItems = container.querySelectorAll('.sub-item');
    const currentCount = currentItems.length;

    if (count === 0) {
        container.innerHTML = `<div class="empty-state"><div class="dash-box">请设置子文件夹数量</div></div>`;
        return;
    }

    if (container.querySelector('.empty-state')) container.innerHTML = '';

    if (count > currentCount) {
        for (let i = currentCount; i < count; i++) {
            const div = document.createElement('div');
            div.className = 'sub-item';
            div.innerHTML = `
                <div class="sub-index">${i + 1}</div>
                <input type="text" class="sub-folder-name" value="子目录 ${String(i + 1).padStart(2, '0')}">
            `;
            container.appendChild(div);
        }
        container.scrollTop = container.scrollHeight;
    } else if (count < currentCount) {
        for (let i = currentCount; i > count; i--) {
            container.lastElementChild.remove();
        }
    }
}

async function createFolders() {
    const parentName = parentInput.value.trim();
    
    // 修复焦点无响应 Bug：使用视觉反馈代替 alert
    if (!parentName) {
        parentInput.classList.add('input-error');
        parentInput.focus();
        setTimeout(() => parentInput.classList.remove('input-error'), 400);
        return;
    }

    const btn = document.getElementById('btnConfirm');
    const originalText = btn.innerText;
    btn.innerText = "正在创建...";
    btn.disabled = true;

    try {
        const subNames = [];
        document.querySelectorAll('.sub-folder-name').forEach(input => {
            if(input.value.trim()) subNames.push(input.value.trim());
        });

        // 1. 创建父文件夹
        const newParent = await eagle.folder.create({ name: parentName });
        
        // 2. 循环创建子文件夹
        if (subNames.length > 0 && newParent.id) {
            for (const subName of subNames) {
                await eagle.folder.create({
                    name: subName,
                    parent: newParent.id
                });
            }
        }
        
        btn.innerText = "创建完成";
        setTimeout(() => {
            btn.innerText = originalText;
            btn.disabled = false;
        }, 1500);

    } catch (error) {
        console.error(error);
        btn.innerText = "创建失败";
        btn.disabled = false;
    }
}

function savePreset() {
    const data = {
        p: parentInput.value,
        c: countInput.value,
        s: Array.from(document.querySelectorAll('.sub-folder-name')).map(i => i.value)
    };
    localStorage.setItem('eagle_folder_preset_v3', JSON.stringify(data));
    
    const btn = document.getElementById('btnSave');
    const oldText = btn.innerText;
    btn.innerText = "✓ 已存本地";
    btn.style.color = "#34c759";
    setTimeout(() => {
        btn.innerText = oldText;
        btn.style.color = "";
    }, 1500);
}

function loadPreset() {
    const str = localStorage.getItem('eagle_folder_preset_v3');
    if (!str) return;
    
    const data = JSON.parse(str);
    parentInput.value = data.p || '';
    countInput.value = data.c || 0;
    
    updateSubInputs(data.c);
    rangeInput.value = data.c > 20 ? 20 : data.c;

    setTimeout(() => {
        const inputs = document.querySelectorAll('.sub-folder-name');
        data.s.forEach((name, i) => { if (inputs[i]) inputs[i].value = name; });
    }, 50);
}