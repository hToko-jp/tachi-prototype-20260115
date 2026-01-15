let currentChart = null;

// window.csvData is loaded from web_data.js
// Data format: [{grade: 1, gender: 'Male', height: 116.4, weight: 21.6}, ...]

document.addEventListener('DOMContentLoaded', () => {
    if (!window.csvData || window.csvData.length === 0) {
        alert('データが読み込めませんでした。process_data.pyを実行してください。');
        return;
    }
    // Initialize theme
    setTheme('theme-c');
});

function setTheme(themeName) {
    document.body.className = '';
    document.body.classList.add(themeName);

    // Update Chart.js defaults based on current theme variables
    const style = getComputedStyle(document.body);
    const textColor = style.getPropertyValue('--chart-text').trim();
    const gridColor = style.getPropertyValue('--chart-grid').trim();

    Chart.defaults.color = textColor;
    Chart.defaults.scale.grid.color = gridColor;

    // Refresh current view if chart exists
    const activeBtn = document.querySelector('.controls button.active');
    if (activeBtn) {
        const view = activeBtn.id.replace('btn-', '');
        switchView(view);
    } else {
        renderGradeChart();
    }
}

function switchView(viewName) {
    // Update active button state
    document.querySelectorAll('.controls button').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${viewName}`).classList.add('active');

    // Clear existing chart
    if (currentChart) {
        currentChart.destroy();
    }

    if (viewName === 'grade') {
        renderGradeChart();
    } else if (viewName === 'gender') {
        renderGenderChart();
    } else if (viewName === 'scatter') {
        renderScatterChart();
    } else if (viewName === 'rohrer') {
        renderRohrerChart();
    }
}

function renderRohrerChart() {
    const ctx = document.getElementById('mainChart').getContext('2d');

    // Categories: Thin, Normal, Overweight, Obese
    // Rohrer < 115: Thin
    // 115 <= Rohrer < 145: Normal
    // 145 <= Rohrer < 160: Overweight
    // 160 <= Rohrer: Obese

    const grades = [1, 2, 3, 4, 5, 6];
    const dataThin = [], dataNormal = [], dataOver = [], dataObese = [];

    grades.forEach(g => {
        const gradeData = window.csvData.filter(d => d.grade === g);
        let thin = 0, normal = 0, over = 0, obese = 0;

        gradeData.forEach(d => {
            if (d.rohrer < 115) thin++;
            else if (d.rohrer < 145) normal++;
            else if (d.rohrer < 160) over++;
            else obese++;
        });

        dataThin.push(thin);
        dataNormal.push(normal);
        dataOver.push(over);
        dataObese.push(obese);
    });

    currentChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: grades.map(g => `${g}年`),
            datasets: [
                {
                    label: 'やせ (<115)',
                    data: dataThin,
                    backgroundColor: 'rgba(54, 162, 235, 0.7)',
                },
                {
                    label: '普通 (115-145)',
                    data: dataNormal,
                    backgroundColor: 'rgba(75, 192, 192, 0.7)',
                },
                {
                    label: '肥満ぎみ (145-160)',
                    data: dataOver,
                    backgroundColor: 'rgba(255, 206, 86, 0.7)',
                },
                {
                    label: '肥満 (160<=)',
                    data: dataObese,
                    backgroundColor: 'rgba(255, 99, 132, 0.7)',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { stacked: true },
                y: {
                    stacked: true,
                    title: { display: true, text: '人数 (人)' }
                }
            },
            plugins: {
                title: { display: true, text: '学年別 体格区分 (ローレル指数) 分布' }
            }
        }
    });
}

function renderGradeChart() {
    const ctx = document.getElementById('mainChart').getContext('2d');

    // Aggregation: Average Height/Weight per Grade
    const grades = [1, 2, 3, 4, 5, 6];
    const avgHeight = [];
    const avgWeight = [];

    grades.forEach(g => {
        const gradeData = window.csvData.filter(d => d.grade === g);
        if (gradeData.length > 0) {
            const sumH = gradeData.reduce((acc, cur) => acc + cur.height, 0);
            const sumW = gradeData.reduce((acc, cur) => acc + cur.weight, 0);
            avgHeight.push((sumH / gradeData.length).toFixed(1));
            avgWeight.push((sumW / gradeData.length).toFixed(1));
        } else {
            avgHeight.push(null);
            avgWeight.push(null);
        }
    });

    currentChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: grades.map(g => `${g}年`),
            datasets: [
                {
                    label: '平均身長 (cm)',
                    data: avgHeight,
                    backgroundColor: 'rgba(66, 224, 245, 0.8)', // Brighter Cyan
                    yAxisID: 'y',
                },
                {
                    label: '平均体重 (kg)',
                    data: avgWeight,
                    type: 'line',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 2,
                    yAxisID: 'y1',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    position: 'left',
                    title: { display: true, text: '身長 (cm)' }
                },
                y1: {
                    position: 'right',
                    title: { display: true, text: '体重 (kg)' },
                    grid: { drawOnChartArea: false }
                }
            },
            plugins: {
                title: { display: true, text: '学年別 平均身長・体重推移' }
            }
        }
    });
}

function renderGenderChart() {
    const ctx = document.getElementById('mainChart').getContext('2d');

    // Compare Average Height by Grade for Male vs Female
    const grades = [1, 2, 3, 4, 5, 6];
    const maleHeight = [];
    const femaleHeight = [];

    grades.forEach(g => {
        // Male
        const mData = window.csvData.filter(d => d.grade === g && d.gender === 'Male');
        if (mData.length > 0) {
            const sum = mData.reduce((acc, cur) => acc + cur.height, 0);
            maleHeight.push((sum / mData.length).toFixed(1));
        } else {
            maleHeight.push(null);
        }
        // Female
        const fData = window.csvData.filter(d => d.grade === g && d.gender === 'Female');
        if (fData.length > 0) {
            const sum = fData.reduce((acc, cur) => acc + cur.height, 0);
            femaleHeight.push((sum / fData.length).toFixed(1));
        } else {
            femaleHeight.push(null);
        }
    });

    currentChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: grades.map(g => `${g}年`),
            datasets: [
                {
                    label: '男子 平均身長',
                    data: maleHeight,
                    backgroundColor: 'rgba(66, 224, 245, 0.8)', // Brighter Cyan
                },
                {
                    label: '女子 平均身長',
                    data: femaleHeight,
                    backgroundColor: 'rgba(255, 99, 132, 0.7)',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: false, title: { display: true, text: '身長 (cm)' } }
            },
            plugins: {
                title: { display: true, text: '男女別 平均身長の比較' }
            }
        }
    });
}

function renderScatterChart() {
    const ctx = document.getElementById('mainChart').getContext('2d');

    const maleData = window.csvData
        .filter(d => d.gender === 'Male')
        .map(d => ({ x: d.weight, y: d.height }));

    const femaleData = window.csvData
        .filter(d => d.gender === 'Female')
        .map(d => ({ x: d.weight, y: d.height }));

    currentChart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [
                {
                    label: '男子',
                    data: maleData,
                    backgroundColor: 'rgba(66, 224, 245, 0.8)', // Brighter Cyan
                },
                {
                    label: '女子',
                    data: femaleData,
                    backgroundColor: 'rgba(255, 99, 132, 0.6)',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { title: { display: true, text: '体重 (kg)' } },
                y: { title: { display: true, text: '身長 (cm)' } }
            },
            plugins: {
                title: { display: true, text: '身長 vs 体重 相関図' }
            }
        }
    });
}
