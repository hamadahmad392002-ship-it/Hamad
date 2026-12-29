# Chai Ghar: Pixel + CAPI practice store

## Meta se 3 cheezein
1. Events Manager > Data sources > apna Pixel/Dataset > ID = META_PIXEL_ID
2. Us ki Settings > Conversions API > Generate access token = META_ACCESS_TOKEN
3. Test events tab > code (TEST12345) = META_TEST_EVENT_CODE

## Deploy
1. Ye folder GitHub repo mein upload karein.
2. vercel.com > Add New > Project > repo import (Framework: Other).
3. Environment Variables mein .env.example wali values daalein > Deploy.
Env badlein to Redeploy zaroor karein.

Local: npm i -g vercel, phir vercel dev

## Test
Events Manager > Test events kholein, website par Add to cart aur order karein.
Har event Browser aur Server dono se aana chahiye (ek deduplicated).
Practice ke baad META_TEST_EVENT_CODE hata dein.

Token kabhi GitHub ya public/ folder mein na daalein.
