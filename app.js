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

    registerDashboardEvents();

    await loadClasses();

}

init();
