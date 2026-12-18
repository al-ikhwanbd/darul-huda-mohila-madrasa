# দারুল হুদা মহিলা মাদরাসা — অনলাইন একাডেমি

## এই প্যাকেজে যা আছে
- মাদরাসার পরিচিতিমূলক ওয়েবসাইট
- শিক্ষার্থী স্ব-নিবন্ধন
- অভিভাবকের মোবাইল নম্বর + পাসওয়ার্ড দিয়ে লগইন
- OTP দিয়ে মোবাইল নম্বর যাচাই
- অ্যাডমিন অনুমোদন না হওয়া পর্যন্ত অপেক্ষমাণ অবস্থা
- অনুমোদিত শিক্ষার্থীর নোটিশ, PDF শিক্ষাসামগ্রী ও ফলাফল দেখার প্রাথমিক ড্যাশবোর্ড
- Supabase ডেটাবেস ও Row Level Security-এর SQL

## নিবন্ধনের চূড়ান্ত নিয়ম
শিক্ষার্থীর নাম, অভিভাবকের মোবাইল নম্বর, বিভাগ, পাসওয়ার্ড। শিক্ষার্থীর নিজস্ব মোবাইল নম্বর নেওয়া হয় না।

## ধাপ ১ — GitHub-এ আপলোড
ZIP extract করে ভেতরের সব ফাইল ও `supabase` ফোল্ডার GitHub repository-র root-এ আপলোড করুন। `index.html` যেন repository-র একেবারে root-এ থাকে।

## ধাপ ২ — Supabase তৈরি
1. Supabase-এ নতুন project তৈরি করুন।
2. Authentication → Providers → Phone চালু করুন।
3. OTP SMS পাঠানোর জন্য Supabase-এ সমর্থিত SMS provider কনফিগার করুন। SMS provider ছাড়া ফোন OTP কাজ করবে না; SMS খরচ হতে পারে।
4. SQL Editor খুলে `supabase/schema.sql`-এর সম্পূর্ণ SQL চালান।
5. Project Settings → API থেকে Project URL এবং anon/publishable key কপি করুন।
6. `config.js`-এ `YOUR_SUPABASE_PROJECT_URL` এবং `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY`-এর জায়গায় আসল মান বসিয়ে GitHub-এ ফাইলটি আপডেট করুন।

**কখনোই service_role/secret key `config.js` বা অন্য কোনো ব্রাউজার ফাইলে দেবেন না।**

## ধাপ ৩ — প্রথম অ্যাডমিন
1. Phone Auth দিয়ে নিজের অভিভাবক নম্বর ব্যবহার করে একটি অ্যাকাউন্ট নিবন্ধন করুন এবং OTP যাচাই করুন।
2. Supabase Dashboard → Authentication → Users থেকে নিজের User ID (UUID) কপি করুন।
3. SQL Editor-এ চালান:
   `insert into public.admin_users(user_id) values ('এখানে-নিজের-UUID');`
4. Table Editor → profiles-এ নিজের রেকর্ডের status `approved` করুন।
5. অন্য শিক্ষার্থীর অনুমোদন দিতে profiles টেবিলে status `approved` করুন; প্রত্যাখ্যান করতে `rejected` দিন।

## ধাপ ৪ — GitHub Pages
Repository → Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/(root)` → Save।

## গুরুত্বপূর্ণ সীমাবদ্ধতা
এটি প্রথম কার্যকর ভিত্তি, সম্পূর্ণ অ্যাডমিন প্যানেল নয়। বর্তমানে অ্যাডমিনকে Supabase Dashboard থেকে শিক্ষার্থী অনুমোদন, নোটিশ, PDF URL ও ফলাফল যোগ করতে হবে। পরবর্তী ধাপে ওয়েবসাইটের ভেতরে নিরাপদ অ্যাডমিন প্যানেল যোগ করা হবে। বাস্তব শিক্ষার্থীর তথ্য ব্যবহারের আগে Supabase Phone Auth, SMS, RLS ও অনুমোদন প্রবাহ পরীক্ষা করুন।
