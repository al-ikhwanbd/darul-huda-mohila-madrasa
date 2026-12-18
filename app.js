(() => {
  const $ = id => document.getElementById(id);
  const msg = (text, error=false) => { $("message").textContent=text; $("message").style.color=error?"#a22":"#0d5b43"; };
  const configured = window.SUPABASE_URL && window.SUPABASE_ANON_KEY &&
    !window.SUPABASE_URL.startsWith("YOUR_") && !window.SUPABASE_ANON_KEY.startsWith("YOUR_");
  if (!configured || !window.supabase) { msg("ওয়েবসাইটের Supabase সংযোগ এখনো সেট করা হয়নি। README.md ও supabase/schema.sql অনুসরণ করুন।", true); return; }
  const client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);

  function tab(which) {
    $("loginForm").classList.toggle("hidden", which !== "login");
    $("signupForm").classList.toggle("hidden", which !== "signup");
    $("otpForm").classList.add("hidden");
    $("showLogin").classList.toggle("active", which === "login");
    $("showSignup").classList.toggle("active", which === "signup");
    msg("");
  }
  $("showLogin").onclick=()=>tab("login");
  $("showSignup").onclick=()=>tab("signup");

  const normalizePhone = value => value.replace(/[^\d+]/g,"");
  $("signupForm").onsubmit=async e=>{
    e.preventDefault(); msg("নিবন্ধন করা হচ্ছে…");
    const name=$("studentName").value.trim(), phone=normalizePhone($("guardianPhone").value);
    const department=$("department").value, password=$("signupPassword").value;
    if(password!==$("confirmPassword").value){msg("দুটি পাসওয়ার্ড এক নয়।",true);return;}
    if(!/^\+8801[3-9]\d{8}$/.test(phone)){msg("সঠিক বাংলাদেশি নম্বর লিখুন: +8801XXXXXXXXX",true);return;}
    const {data,error}=await client.auth.signUp({phone,password,options:{data:{student_name:name,department}}});
    if(error){msg(error.message,true);return;}
    sessionStorage.setItem("pending_phone",phone);
    $("signupForm").classList.add("hidden"); $("loginForm").classList.add("hidden");
    $("otpForm").classList.remove("hidden");
    msg(data.session?"নিবন্ধন হয়েছে। অ্যাকাউন্ট অনুমোদনের অপেক্ষায় থাকবে।":"মোবাইলে পাঠানো OTP দিয়ে নম্বর যাচাই করুন।");
  };
  $("otpForm").onsubmit=async e=>{
    e.preventDefault(); const phone=sessionStorage.getItem("pending_phone");
    const {error}=await client.auth.verifyOtp({phone,token:$("otpCode").value.trim(),type:"sms"});
    if(error){msg(error.message,true);return;}
    sessionStorage.removeItem("pending_phone"); $("otpForm").classList.add("hidden");
    tab("login"); msg("মোবাইল নম্বর যাচাই হয়েছে। অ্যাডমিন অনুমোদনের পর লগইন করতে পারবেন।");
  };
  $("loginForm").onsubmit=async e=>{
    e.preventDefault(); msg("লগইন করা হচ্ছে…");
    const phone=normalizePhone($("loginPhone").value), password=$("loginPassword").value;
    const {data,error}=await client.auth.signInWithPassword({phone,password});
    if(error){msg("লগইন হয়নি। নম্বর, পাসওয়ার্ড ও OTP যাচাই করুন।",true);return;}
    await showDashboard(data.user);
  };
  async function showDashboard(user){
    $("dashboard").classList.remove("hidden"); $("account").classList.add("hidden");
    const {data:profile,error}=await client.from("profiles").select("student_name,department,status").eq("id",user.id).single();
    if(error){msg("প্রোফাইল পাওয়া যায়নি।",true);return;}
    $("welcome").textContent=profile.student_name+" — "+profile.department;
    if(profile.status!=="approved"){
      $("approvalStatus").textContent="আপনার নিবন্ধন গ্রহণ করা হয়েছে। অ্যাডমিন অনুমোদন দিলে ড্যাশবোর্ডের সুবিধাগুলো চালু হবে।";
      $("studentContent").classList.add("hidden"); return;
    }
    $("approvalStatus").textContent="স্বাগতম! আপনার অ্যাকাউন্ট অনুমোদিত।";
    $("studentContent").classList.remove("hidden");
    await loadList("notices","notices","title,body,created_at");
    await loadList("materials","materials","title,description,file_url");
    await loadList("results","results","exam_name,session,score,remarks");
  }
  async function loadList(table,target,columns){
    const {data,error}=await client.from(table).select(columns).order("created_at",{ascending:false}).limit(30);
    const el=$(target); if(error){el.textContent="তথ্য লোড করা যায়নি।";return;}
    el.replaceChildren();
    (data||[]).forEach(row=>{const p=document.createElement("p");p.textContent=Object.values(row).filter(Boolean).join(" — ");el.appendChild(p);});
    if(!data?.length)el.textContent="এখনো কোনো তথ্য যোগ করা হয়নি।";
  }
  $("logout").onclick=async()=>{await client.auth.signOut();$("dashboard").classList.add("hidden");$("account").classList.remove("hidden");tab("login");msg("লগআউট হয়েছে।");};
  client.auth.getSession().then(({data})=>{if(data.session)showDashboard(data.session.user);});
})();