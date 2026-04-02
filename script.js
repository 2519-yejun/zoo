// [시스템 설정] 상태 변수 및 게임 엔진 초기화
let score = 0;
let timeLeft = 15;
let timerInterval = null;
let targetTimeout = null;
let isPlaying = false;
let activeTarget = null; // 현재 화면에 렌더링된 단일 타겟 추적

// [DOM 캐싱] 화면 요소 연결
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const board = document.getElementById('game-board');
const startBtn = document.getElementById('start-btn');

// [데이터베이스] 사용자 폴더 내 실제 파일 확장자와 1:1 매칭 완료
const targets = [
    { image: 'image_0.jpg', points: 1, weight: 1 },      // JPG
    { image: 'image_1.jpg', points: 1, weight: 1 },      // JPG
    { image: 'image_2.png', points: 100, weight: 0.25 }, // PNG (100점)
    { image: 'image_3.jpg', points: 10, weight: 0.5 }    // JPG (10점)
];

// [알고리즘] 가중치 기반 확률 선택 루틴
function getWeightedRandomTarget() {
    let totalWeight = targets.reduce((acc, target) => acc + target.weight, 0);
    let randomNum = Math.random() * totalWeight;
    let sum = 0;
    for (let i = 0; i < targets.length; i++) {
        sum += targets[i].weight;
        if (randomNum < sum) return targets[i];
    }
}

// [이벤트] 게임 시작 시퀀스
startBtn.addEventListener('click', () => {
    score = 0;
    timeLeft = 15;
    scoreEl.textContent = score;
    timeEl.textContent = timeLeft;
    isPlaying = true;
    startBtn.style.display = 'none'; // 시작 버튼 은닉
    board.innerHTML = ''; // 보드 초기화

    // 마스터 타이머 (1초 주기)
    timerInterval = setInterval(() => {
        timeLeft--;
        timeEl.textContent = timeLeft;
        if (timeLeft <= 0) endGame();
    }, 1000);

    spawnTarget(); // 최초 타겟 렌더링
});

// [코어 로직] 단일 타겟 생성 및 즉각 반응 엔진
function spawnTarget() {
    if (!isPlaying) return;

    // 1. 기존 타겟 즉시 파괴 (중복 및 겹침 원천 차단)
    if (activeTarget) {
        clearTimeout(targetTimeout); // 이전 타겟의 소멸 타이머 해제
        activeTarget.remove();
        activeTarget = null;
    }

    // 2. 새 타겟 렌더링
    const randomTarget = getWeightedRandomTarget();
    const targetEl = document.createElement('div');
    targetEl.classList.add('target-face');
    
    // 이미지 경로 설정
    targetEl.style.backgroundImage = `url('${randomTarget.image}')`;

    // 3. 중앙 영역 좌표 연산 (400x400 보드 기준)
    const boardSize = 400;
    const targetSize = 100; // CSS에 정의된 타겟 크기와 동일해야 함
    const minCoord = (boardSize - targetSize) / 4; 
    const maxCoord = boardSize - minCoord - targetSize; 
    
    const left = Math.floor(Math.random() * (maxCoord - minCoord) + minCoord);
    const top = Math.floor(Math.random() * (maxCoord - minCoord) + minCoord);
    
    targetEl.style.left = `${left}px`;
    targetEl.style.top = `${top}px`;

    // 4. 반응형 클릭 이벤트 (클릭 시 지연 시간 0초)
    targetEl.addEventListener('mousedown', (e) => {
        e.preventDefault(); // 드래그 방지
        score += randomTarget.points;
        scoreEl.textContent = score;
        
        clearTimeout(targetTimeout); // 타임아웃 해제
        targetEl.remove(); // 노드 즉각 삭제
        activeTarget = null;
        
        spawnTarget(); // 딜레이 없이 즉시 다음 타겟 렌더링
    });

    board.appendChild(targetEl);
    activeTarget = targetEl;

    // 5. 0.7초 자동 소멸 및 재생성 루프
    targetTimeout = setTimeout(() => {
        if (targetEl.parentElement) {
            targetEl.remove();
            activeTarget = null;
            spawnTarget(); // 소멸 후 즉시 다음 타겟 렌더링
        }
    }, 700);
}

// [종료] 시스템 리소스 해제
function endGame() {
    isPlaying = false;
    clearInterval(timerInterval);
    clearTimeout(targetTimeout); // 마지막 타겟의 소멸 타이머 해제
    
    if (activeTarget) {
        activeTarget.remove();
        activeTarget = null;
    }
    
    setTimeout(() => {
        alert(`게임 종료! 최종 점수: ${score}점`);
        startBtn.style.display = 'block';
        startBtn.textContent = '다시 도전';
        board.appendChild(startBtn);
    }, 50);
}