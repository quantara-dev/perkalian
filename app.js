/* =====================================================
   SUPABASE CONFIG
===================================================== */

const SUPABASE_URL =
"https://vpsxtemrynbisqekbgpf.supabase.co";

const SUPABASE_KEY =
"sb_publishable_n_Q6JTlnckCI6vlAPu2L7A_27nkhJnB";

const supabase =
window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

/* =====================================================
   GAME STATE
===================================================== */

const gameState = {

    studentId:null,

    selectedName:"",

    selectedClass:"",

    mode:"",

    level:1,

    saveHistory:false,

    questions:[],

    answers:[],

    currentQuestionIndex:0,

    correctAnswers:0,

    wrongAnswers:0,

    startTime:null,

    questionStart:null,

    timer:null,

    timeLeft:600,

    isGameActive:false

};


/* =====================================================
   HELPER
===================================================== */

function $(id){

    return document.getElementById(id);

}

function showScreen(id){

    $("dashboard").classList.add("hidden");

    $("game-screen").classList.add("hidden");

    $("report-screen").classList.add("hidden");

    $(id).classList.remove("hidden");

}


/* =====================================================
   LOAD KELAS
===================================================== */

async function loadClasses(){

    const kelasSelect =
    $("kelas-select");

    kelasSelect.innerHTML =
    `<option value="">-- Pilih Kelas --</option>`;

    const {

        data,

        error

    } = await supabase

    .from("v_classes")

    .select("*")

    .order("class_name");

    if(error){

        console.error(error);

        return;

    }

    data.forEach(kelas=>{

        kelasSelect.innerHTML+=`

            <option value="${kelas.class_name}">

                ${kelas.class_name}

            </option>

        `;

    });

}


/* =====================================================
   LOAD SISWA
===================================================== */

async function loadStudents(className){

    const namaSelect =
    $("nama-select");

    namaSelect.disabled=false;

    namaSelect.innerHTML=
    `<option value="">-- Pilih Nama --</option>`;

    const {

        data,

        error

    } = await supabase

    .from("v_students")

    .select("*")

    .eq("class_name",className)

    .order("student_name");

    if(error){

        console.error(error);

        return;

    }

    data.forEach(student=>{

        namaSelect.innerHTML+=`

        <option value="${student.id}">

            ${student.student_name}

        </option>

        `;

    });

}


/* =====================================================
   VALIDASI FORM
===================================================== */

function validateForm(){

    const ready=

    gameState.selectedClass!=="" &&

    gameState.studentId!==null &&

    gameState.mode!=="" &&

    $("level-select").value!=="";

    $("mulai-btn").disabled=!ready;

}


/* =====================================================
   DASHBOARD EVENT
===================================================== */

function registerDashboardEvents(){

    $("kelas-select")

    .addEventListener(

        "change",

        async function(){

            gameState.selectedClass=

            this.value;

            gameState.studentId=null;

            gameState.selectedName="";

            if(this.value!=""){

                await loadStudents(this.value);

            }

            validateForm();

        }

    );



    $("nama-select")

    .addEventListener(

        "change",

        function(){

            gameState.studentId=

            Number(this.value);

            gameState.selectedName=

            this.options[this.selectedIndex].text;

            validateForm();

        }

    );



    document

    .querySelectorAll(

        "input[name=mode]"

    )

    .forEach(radio=>{

        radio.addEventListener(

            "change",

            function(){

                gameState.mode=this.value;

                $("level-select").disabled=false;

                validateForm();

            }

        );

    });



    $("level-select")

    .addEventListener(

        "change",

        function(){

            gameState.level=

            Number(this.value);

            validateForm();

        }

    );



    $("simpan-riwayat")

    .addEventListener(

        "change",

        function(){

            gameState.saveHistory=

            this.checked;

        }

    );



    $("mulai-btn")

    .addEventListener(

        "click",

        startGame

    );

}


/* =====================================================
   START GAME
===================================================== */

function startGame(){
$("timer").textContent="10:00";
    gameState.questions=[];

    gameState.answers=[];

    gameState.currentQuestionIndex=0;

    gameState.correctAnswers=0;

    gameState.wrongAnswers=0;

    gameState.timeLeft=600;

    gameState.startTime=new Date();

    gameState.isGameActive=true;

    $("player-info").textContent=

        gameState.selectedName+

        " - "+

        gameState.selectedClass;

    showScreen("game-screen");

}


/* =====================================================
   INIT
===================================================== */

async function init(){

    await checkConnection();

    registerDashboardEvents();

    await loadClasses();

}

init();

/* =====================================================
   GENERATE QUESTIONS
===================================================== */

function generateQuestions(level, mode) {

    let first = [];
    let second = [];

    switch (level) {

        case 1:
            first = [2,3,4,5,6];
            second = [2,3,4,5,6,7,8,9,10];
            break;

        case 2:
            first = [7,8,9,10];
            second = [2,3,4,5,6,7,8,9,10];
            break;

        default:
            first = [2,3,4,5,6,7,8,9,10];
            second = [2,3,4,5,6,7,8,9,10];

    }

    const questions = [];

    first.forEach(a => {

        second.forEach(b => {

            questions.push({

                first: a,
                second: b,
                answer: a * b

            });

        });

    });

    questions.sort(() => Math.random() - 0.5);

    if (mode === "cepat") {

        return questions.slice(0,20);

    }

    return questions;

}

/* =====================================================
   START TIMER
===================================================== */

function startTimer(){

    clearInterval(gameState.timer);

    gameState.timer = setInterval(()=>{

        gameState.timeLeft--;

        const m = Math.floor(gameState.timeLeft/60);

        const s = gameState.timeLeft%60;

        $("timer").textContent =
            `${m}:${String(s).padStart(2,"0")}`;

        if(gameState.timeLeft<=0){

            endGame("Waktu Habis");

        }

    },1000);

}

/* =====================================================
   UPDATE HEADER
===================================================== */

function updateHeader(){

    $("progress-info").textContent =
        `Soal ${gameState.currentQuestionIndex+1}
        / ${gameState.questions.length}`;

    const accuracy =
gameState.questions.length
?
Math.round(
(gameState.correctAnswers /
gameState.questions.length)*100
)
:
0;

    $("accuracy").textContent =
        accuracy+"%";

    $("errors").textContent =
        gameState.wrongAnswers+"/5";

}

/* =====================================================
   SHOW QUESTION
===================================================== */

function showNextQuestion(){

    if(
        gameState.currentQuestionIndex
        >=
        gameState.questions.length
    ){

        endGame("Semua Soal Selesai");

        return;

    }

    const q =
        gameState.questions[
            gameState.currentQuestionIndex
        ];

    $("question").textContent =
        `${q.first} × ${q.second} = ?`;

    $("answer-input").value="";

    $("answer-input").focus();

    gameState.questionStart =
        performance.now();

    updateHeader();

}

/* =====================================================
   SUBMIT
===================================================== */

function submitAnswer(){

    if(!gameState.isGameActive)
        return;

    const value =
        Number($("answer-input").value);

    if(isNaN(value))
        return;

    const q =
        gameState.questions[
            gameState.currentQuestionIndex
        ];

    const responseTime =
        Math.round(
            performance.now()
            -
            gameState.questionStart
        );

    const correct =
        value===q.answer;

    if(correct){

        gameState.correctAnswers++;

    }else{

        gameState.wrongAnswers++;

        $("answer-input")
            .classList
            .add("error-indicator");

        setTimeout(()=>{

            $("answer-input")
            .classList
            .remove("error-indicator");

        },300);

    }

    gameState.answers.push({

        question_number:
            gameState.currentQuestionIndex+1,

        operand_1:q.first,

        operand_2:q.second,

        correct_answer:q.answer,

        student_answer:value,

        is_correct:correct,

        response_time_ms:responseTime

    });

    gameState.currentQuestionIndex++;

    if(gameState.wrongAnswers>=5){

        endGame(
            "Melebihi batas kesalahan"
        );

        return;

    }

    showNextQuestion();
   setTimeout(()=>{

    $("answer-input").focus();

},50);

}
$("submit-btn")
.addEventListener(
    "click",
    submitAnswer
);

$("answer-input")
.addEventListener(
    "keypress",
    function(e){

        if(e.key==="Enter"){
if($("answer-input").value==="")
    return;

$("submit-btn").disabled=true;

setTimeout(()=>{

    $("submit-btn").disabled=false;

},200);
            submitAnswer();

        }

    }
);

/* =====================================================
   SAVE GAME RESULT
===================================================== */

async function saveGameResult(){

    const duration =
        Math.round(
            (new Date()-gameState.startTime)/1000
        );

    const accuracy =
        Number(

            (
                gameState.correctAnswers /
                gameState.questions.length
            )*100

        ).toFixed(2);

    const status =

        accuracy>=90 &&
        gameState.wrongAnswers<=5

        ?

        "Lulus"

        :

        "Belum Lulus";



    const {

        data,

        error

    }

    = await supabase

    .from("game_results")

    .insert({

        student_id:
            gameState.studentId,

        level:
            gameState.level,

        game_mode:
            gameState.mode,

        total_questions:
            gameState.questions.length,

        correct_answers:
            gameState.correctAnswers,

        wrong_answers:
            gameState.wrongAnswers,

        accuracy:
            accuracy,

        duration_seconds:
            duration,

        status:
            status,

        started_at:
            gameState.startTime,

        finished_at:
            new Date()

    })

    .select()

    .single();



    if(error){

        console.error(error);

        return null;

    }



    return data;

}

/* =====================================================
   SAVE ANSWERS
===================================================== */

async function saveAnswers(gameResultId){

    if(gameState.answers.length==0)
        return;

    const rows =

        gameState.answers.map(a=>({

            game_result_id:
                gameResultId,

            question_number:
                a.question_number,

            operand_1:
                a.operand_1,

            operand_2:
                a.operand_2,

            correct_answer:
                a.correct_answer,

            student_answer:
                a.student_answer,

            is_correct:
                a.is_correct,

            response_time_ms:
                a.response_time_ms

        }));


    const {

        error

    }

    = await supabase

    .from("game_answers")

    .insert(rows);

    if(error){

        console.error(error);

    }

}

/* =====================================================
   END GAME
===================================================== */

async function endGame(reason){

    if(!gameState.isGameActive)
        return;

    gameState.isGameActive=false;

    clearInterval(gameState.timer);

    let result=null;

    if(gameState.saveHistory){

        result=

        await saveGameResult();

        if(result){

            await saveAnswers(result.id);

        }

    }

    showReport(reason);

}

/* =====================================================
   REPORT
===================================================== */

function showReport(reason){

    const accuracy =

        Math.round(

            (
                gameState.correctAnswers
                /
                gameState.questions.length
            )*100

        );

    const duration =

        Math.round(

            (new Date()-gameState.startTime)/1000

        );

    const status =

        accuracy>=90 &&
        gameState.wrongAnswers<=5;

    const badge = $("status-badge");

    badge.className="";

    badge.classList.add(

        status

        ?

        "bg-green-500"

        :

        "bg-red-500"

    );

    badge.innerHTML=

        status

        ?

        "✅ LULUS"

        :

        "❌ BELUM LULUS";



    $("report-content").innerHTML=`

        <div class="space-y-3">

        <p>

        <b>Nama :</b>

        ${gameState.selectedName}

        </p>

        <p>

        <b>Kelas :</b>

        ${gameState.selectedClass}

        </p>

        <p>

        <b>Level :</b>

        ${gameState.level}

        </p>

        <p>

        <b>Mode :</b>

        ${gameState.mode}

        </p>

        <hr>

        <p>

        <b>Alasan :</b>

        ${reason}

        </p>

        <p>

        <b>Benar :</b>

        ${gameState.correctAnswers}

        </p>

        <p>

        <b>Salah :</b>

        ${gameState.wrongAnswers}

        </p>

        <p>

        <b>Akurasi :</b>

        ${accuracy}%

        </p>

        <p>

        <b>Durasi :</b>

        ${duration} detik

        </p>

        </div>

    `;

    showScreen("report-screen");

}

/* =====================================================
   RESET GAME
===================================================== */

function resetGame(){

    clearInterval(gameState.timer);

    gameState.questions=[];

    gameState.answers=[];

    gameState.currentQuestionIndex=0;

    gameState.correctAnswers=0;

    gameState.wrongAnswers=0;

    gameState.timeLeft=600;

    gameState.startTime=null;

    gameState.questionStart=null;

    gameState.isGameActive=false;

    $("answer-input").value="";

    $("timer").textContent="10:00";

}

function retryGame(){

    resetGame();

    startGame();

}

function backHome(){

    resetGame();

    showScreen("dashboard");

}

function nextLevel(){

    if(gameState.level>=3){

        alert("Selamat! Semua level telah selesai.");

        backHome();

        return;

    }

    gameState.level++;

    $("level-select").value=gameState.level;

    retryGame();

}

$("retry-btn")
.addEventListener(
    "click",
    retryGame
);

$("home-btn")
.addEventListener(
    "click",
    backHome
);

$("next-level-btn")
.addEventListener(
    "click",
    nextLevel
);

async function endGame(reason){

    if(!gameState.isGameActive)
        return;

    gameState.isGameActive=false;

    clearInterval(gameState.timer);

    $("question").textContent="Menyimpan hasil...";

    let result=null;

    if(gameState.saveHistory){

        result=await saveGameResult();

        if(result){

            await saveAnswers(result.id);

        }

    }

    showReport(reason);

}

async function checkConnection(){

    const {error}=await supabase
        .from("v_classes")
        .select("*")
        .limit(1);

    if(error){

        alert(
            "Tidak dapat terhubung ke database."
        );

        console.error(error);

    }

}


