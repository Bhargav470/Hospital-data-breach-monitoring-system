# Hospital Data Breach Management System - Kaise Kaam Karta Hai?

Ye document aapko detail me samjhayega ki aapka project kis architecture par based hai, iska main goal kya hai, aur data ka flow (frontend se lekar database tak) kaise hota hai.

---

## 🎯 1. Project Ka Main Motive (Kyu banaya gaya?)

Hospital me lakho patients ka bohot sensitive data (jaise health records, personal details, insurance info) store hota hai. Agar koi aisi file ya system ko access karne ki koshish karta hai jiska access uske paas nahi hai (chahye wo koi hacker ho ya hospital ka hi koi unauthorized staff), toh use **Data Breach** kaha jata hai.

**Ye platform isliye banaya gaya hai taaki:**
1. **Tracking:** Agar koi aisi unauthorized access ya cyber attack hota hai, toh use turant system me log (record) kiya ja sake.
2. **Investigation:** Us breach ki puri investigation ho sake ki data kahan se leak hua aur kisne kiya.
3. **Action (Remediation):** Us leak ko band karne ke liye kya steps liye gaye, wo track ho sake.
4. **Compliance & Reporting:** Government authorities (jaise HIPAA ya CERT-In) ko report bheji ja sake ki humne is issue ko solve kar diya hai.
5. **Prevention:** Ek secure Role-Based Access system banaya jaye jisme sirf authorized log hi patients ka data dekh sakein.

---

## 🏗️ 2. Project Architecture (MERN/PERN jaisa lekin MySQL ke sath)

Aapka project **3 Tiers (Layers)** me divided hai:

### A. Frontend (User Interface)
- **Technology:** React.js (Vite ke sath) aur Tailwind CSS v4.
- **Kaam:** Ye wo hissa hai jo user ko screen par dikhta hai. Jese login screen, dashboard, tables. Ye directly database se baat nahi karta. Ye backend API ko requests (HTTP calls) bhejta hai.
- **Folder:** `frontend/`

### B. Backend (Server & API Layer)
- **Technology:** Node.js aur Express.js.
- **Kaam:** Ye aapke app ka "Dimaag" (Brain) hai. Frontend jab koi data mangta hai, toh Backend us request ko check karta hai ki user authorized hai ya nahi (JWT token se). Fir wo Database se data nikal kar frontend ko deta hai.
- **Folder:** `backend/`

### C. Database (Storage Layer)
- **Technology:** MySQL.
- **Kaam:** Saara data (Hospitals, Patients, Users, Breaches, Logs) yahan securely tables me store hota hai.
- **Schema:** `schema.sql` me likha hua hai.

---

## 🔌 3. Database Connection Kahan Aur Kaise Hua Hai?

Aapka database connection backend me manage hota hai. Iski specific file hai: 
👉 **`backend/config/db.js`**

**Kaise kaam karta hai:**
1. **`.env` file:** Aapke database ka password aur username (root, mysql@123) backend ke `.env` file me chupa hua hai taaki koi aur is password ko code me na dekh sake.
2. **`mysql2` package:** Node.js me MySQL chalane ke liye `mysql2` naam ki library use hui hai.
3. **Connection Pool:** `db.js` file me ek "Connection Pool" banaya gaya hai. Pool ka fayda ye hota hai ki har naye user ke liye database baar-baar open aur close nahi hota. Ye connection ko open rakhta hai jisse app bohot fast (speedy) rehti hai.

*Ek example flow:*
`Frontend (Axios) -> Backend Route (routes/hospitals.js) -> Controller (controllers/hospitalController.js) -> Database (db.execute('SELECT * FROM Hospital')) -> Wapas Frontend par show hona.`

---

## 🔐 4. Security Aur Authentication (Un-authorized Access ko Rokna)

Aapne platform me **JWT (JSON Web Token)** lagaya hai.
1. **Login Flow:** Jab aap email aur password daalte hain, backend aapke password ko encrypt (bcrypt) karke database wale hash se match karta hai. 
2. **Token Generation:** Match hone par backend ek secret "Ticket" (Token) generate karke frontend ko deta hai.
3. **Access Control:** Frontend ye token apne paas save kar leta hai (localStorage me). Ab agar user Dashboard ya Patients ki list dekhna chahta hai, toh wo ye ticket sath bhejta hai. 
4. Agar koi bina login kiye direct URL open karne ki koshish karega, toh backend API error de degi `{"message": "No token"}` (jo maine pehle tests me check kiya tha).

**Roles (Role-Based Access Control - RBAC):**
Is system me alag-alag level ke users hain:
- **Admin:** Sab kuch dekh aur edit kar sakta hai.
- **Manager/Analyst:** Sirf breaches log aur investigate kar sakte hain.
- **Auditor:** Sirf audit logs aur reports dekh sakte hain.
*(Isse ensure hota hai ki hospital ka normal staff patients ka sensitive data bina permission nahi dekh sakta).*

---

## 🚀 5. Poora Web App Aise Kaam Karta Hai (Ek Cycle)

1. **Detection:** Kisi hospital me data leak hota hai.
2. **Logging in App:** Ek authorized Analyst login karke "New Breach" create karta hai ki kis hospital me, kya attack hua (e.g., Ransomware).
3. **Investigation:** System us breach ko "Open" status deta hai. Engineer usko investigate karta hai aur `Investigations.jsx` page me details fill karta hai.
4. **Remediation:** Pata chalne ke baad, us loop-hole ko band kiya jata hai (jaise server patch karna) aur `Remediations.jsx` me action record kiya jata hai.
5. **Notification:** Authorities ko email/sms alert bheja jata hai (`Notifications.jsx`).
6. **Closing:** Jab issue 100% resolve ho jata hai, tab compliance report generate hoti hai aur breach ko "Closed" mark kar diya jata hai.
7. **Audit:** Ye sab kisne kiya, kab kiya, aur kis IP address se kiya? Ye sab automatically `Audit_Log` table me record ho jata hai taaki kal ko koi deny na kar sake!

---

**Summary:** 
Ye app ek complete cycle hai kisi bhi cyber threat ya data leak ko pakadne, uski jaanch padtaal karne, use fix karne, aur uski legal reporting karne ke liye. 

Aap ise padh lijiye, fir hum next step (Ek badhiya aur Acha sa UI Interface lagana) ki taraf badhenge!
