let monthlyPrices = [100, 140, 200];
let quarterlyPrices = [270, 390, 540];

function calculatePlan() {

    let type = Number(document.getElementById("planType").value);

    let duration = Number(document.getElementById("planDuration").value);

    let start = document.getElementById("startDate").value;

    let price;
    let discount = 0;

    if (start == "") {
        document.getElementById("planResult").innerHTML =
            "يرجى اختيار تاريخ البداية";
        return;
    }

    if (duration == 30) {
        price = monthlyPrices[type];
    }

    else {
        price = quarterlyPrices[type];
        discount = monthlyPrices[type] * 3 - price;
    }

    let end = new Date(start + "T00:00:00");

    end.setDate(end.getDate() + duration);

    document.getElementById("planResult").innerHTML =
        "السعر النهائي: " + price + " د.ل<br>" +
        "التوفير: " + discount + " د.ل<br>" +
        "تاريخ الانتهاء: " + end.toLocaleDateString("ar-LY");
}
// أسماء الباقات

let planNames = ["الأساسية", "المتقدمة", "المميزة VIP"];


// استرجاع بيانات الأعضاء

function getMembers() {

    let data = localStorage.getItem("gymcore_members");

    if (data == null) {
        return [];
    }

    return JSON.parse(data);
}


// حفظ بيانات الأعضاء

function saveMembers(members) {

    localStorage.setItem(
        "gymcore_members",
        JSON.stringify(members)
    );
}


// تسجيل عضو جديد

function registerMember(event) {

    event.preventDefault();

    let name = document.getElementById("name").value.trim();

    let phone = document.getElementById("phone").value;

    let type = Number(document.getElementById("memberPlan").value);

    let duration = Number(document.getElementById("memberDuration").value);

    let start = document.getElementById("memberStart").value;

    if (name == "") {
        document.getElementById("registerResult").innerText =
            "يرجى إدخال الاسم";
        return;
    }

    let members = getMembers();

    let id = 1;

    for (let i = 0; i < members.length; i++) {

        if (members[i].id >= id) {
            id = members[i].id + 1;
        }
    }

    let price;

    if (duration == 30) {
        price = monthlyPrices[type];
    }

    else {
        price = quarterlyPrices[type];
    }

    let end = new Date(start + "T12:00:00");

    end.setDate(end.getDate() + duration);

    let member = {
        id: id,
        name: name,
        phone: phone,
        type: type,
        duration: duration,
        price: price,
        start: start,
        end: end.toISOString().slice(0, 10),
        code: "M" + String(id).padStart(4, "0")
    };

    members.push(member);

    saveMembers(members);

    document.getElementById("registerResult").innerText =
        "تم التسجيل بنجاح. رمز الدخول الخاص بك: " + member.code;

    event.target.reset();
}
// تسجيل الدخول

function login() {

    let role = document.getElementById("role").value;

    let code = document.getElementById("loginCode")
                       .value.trim().toUpperCase();

    let members = getMembers();

    if (role == "employee") {

        if (code == "E0001") {

            sessionStorage.setItem("role", "employee");

            window.location.href = "employee.html";

            return;
        }
    }

    else {

        for (let i = 0; i < members.length; i++) {

            if (members[i].code == code) {

                sessionStorage.setItem("role", "member");

                sessionStorage.setItem("memberCode", code);

                window.location.href = "member.html";

                return;
            }
        }
    }

    document.getElementById("loginResult").innerText =
        "رمز الدخول غير صحيح";
}


// تسجيل الخروج

function logout() {

    sessionStorage.removeItem("role");

    sessionStorage.removeItem("memberCode");

    window.location.href = "login.html";
}
// حساب عدد الأيام حتى تاريخ معين

function daysUntil(date) {

    let today = new Date();

    today.setHours(0, 0, 0, 0);

    let target = new Date(date + "T00:00:00");

    let difference = target - today;

    return Math.round(difference / 86400000);
}


// تحديد حالة الاشتراك

function getStatus(member) {

    let days = daysUntil(member.end);

    if (daysUntil(member.start) > 0) {
        return "لم يبدأ";
    }

    if (days <= 0) {
        return "منتهي";
    }

    else if (days <= 7) {
        return "قريب من الانتهاء";
    }

    else {
        return "نشط";
    }
}


// عرض بيانات العميل

function showMember() {

    if (sessionStorage.getItem("role") != "member") {

        window.location.href = "login.html";

        return;
    }

    let code = sessionStorage.getItem("memberCode");

    let members = getMembers();

    let member = null;

    for (let i = 0; i < members.length; i++) {

        if (members[i].code == code) {

            member = members[i];

            break;
        }
    }

    if (member == null) {

        logout();

        return;
    }

    document.getElementById("memberName").innerText = member.name;

    document.getElementById("memberNumber").innerText = member.id;

    document.getElementById("memberPhone").innerText = member.phone;

    document.getElementById("memberCode").innerText = member.code;

    document.getElementById("currentPlan").innerText =
        planNames[member.type];

    document.getElementById("currentPrice").innerText =
        member.price + " د.ل";

    document.getElementById("currentStart").innerText = member.start;

    document.getElementById("currentEnd").innerText = member.end;

    let days = daysUntil(member.end);

    days = Math.max(0, Math.min(days, member.duration));

    document.getElementById("remainingDays").innerText =
        days + " يومًا";

    let progress = (member.duration - days) / member.duration * 100;

    document.getElementById("membershipProgress").value = progress;

    let status = getStatus(member);

    let statusElement = document.getElementById("memberStatus");

    statusElement.innerText = status;

    if (status == "نشط") {
        statusElement.className = "status-active";
    }

    else if (status == "قريب من الانتهاء") {
        statusElement.className = "status-warning";
    }

    else if (status == "منتهي") {
        statusElement.className = "status-expired";
    }

    else {
        statusElement.className = "status-pending";
    }
}
// عرض بيانات الأعضاء والإحصائيات

function showEmployees() {

    if (sessionStorage.getItem("role") != "employee") {

        window.location.href = "login.html";

        return;
    }

    let members = getMembers();

    let search = document.getElementById("searchMember")
                         .value.toLowerCase();

    let filter = document.getElementById("statusFilter").value;

    let table = document.getElementById("membersTable");

    table.innerHTML = "";

    let active = 0;
    let expired = 0;
    let total = 0;

    for (let i = 0; i < members.length; i++) {

        let member = members[i];

        let status = getStatus(member);

        total = total + member.price;

        if (status == "نشط" || status == "قريب من الانتهاء") {
            active++;
        }

        if (status == "منتهي") {
            expired++;
        }

        let matches =
            member.name.toLowerCase().includes(search) ||
            member.phone.includes(search) ||
            member.code.toLowerCase().includes(search);

        if (!matches) {
            continue;
        }

        if (filter != "all" && status != filter) {
            continue;
        }

        let row = table.insertRow();

        row.insertCell().innerText = member.id;
        row.insertCell().innerText = member.name;
        row.insertCell().innerText = member.phone;
        row.insertCell().innerText = member.code;
        row.insertCell().innerText = planNames[member.type];
        row.insertCell().innerText = member.end;

        let statusCell = row.insertCell();

        statusCell.innerText = status;

        if (status == "نشط") {
            statusCell.className = "status-active";
        }

        else if (status == "منتهي") {
            statusCell.className = "status-expired";
        }

        else if (status == "قريب من الانتهاء") {
            statusCell.className = "status-warning";
        }

        let actions = row.insertCell();

        actions.innerHTML =

            '<button class="edit-btn" onclick="editMember(' +
            member.id + ')">تعديل</button>' +

            '<button class="delete-btn" onclick="deleteMember(' +
            member.id + ')">حذف</button>' +

            '<button class="renew-btn" onclick="renewMember(' +
            member.id + ')">تجديد</button>';
    }

    document.getElementById("totalMembers").innerText = members.length;

    document.getElementById("activeMembers").innerText = active;

    document.getElementById("expiredMembers").innerText = expired;

    document.getElementById("totalPrice").innerText = total + " د.ل";
}
function editMember(id) {

    let members = getMembers();

    for (let i = 0; i < members.length; i++) {

        if (members[i].id == id) {

            let member = members[i];

            document.getElementById("editId").value = id;

            document.getElementById("name").value = member.name;

            document.getElementById("phone").value = member.phone;

            document.getElementById("memberPlan").value = member.type;

            document.getElementById("memberDuration").value =
                member.duration;

            document.getElementById("memberStart").value = member.start;

            document.getElementById("formTitle").innerText =
                "تعديل بيانات العضو";

            document.getElementById("employeeForm")
                    .scrollIntoView();

            break;
        }
    }
}
function saveEmployeeMember(event) {

    event.preventDefault();

    let id = document.getElementById("editId").value;

    if (id == "") {

        registerMember(event);

        showEmployees();

        return;
    }

    let members = getMembers();

    for (let i = 0; i < members.length; i++) {

        if (members[i].id == id) {

            let member = members[i];

            let name = document.getElementById("name").value.trim();

            if (name == "") {
                alert("يرجى إدخال الاسم");
                return;
            }

            member.name = name;

            member.phone = document.getElementById("phone").value;

            member.type = Number(
                document.getElementById("memberPlan").value
            );

            member.duration = Number(
                document.getElementById("memberDuration").value
            );

            member.start = document.getElementById("memberStart").value;

            if (member.duration == 30) {

                member.price = monthlyPrices[member.type];

            }

            else {

                member.price = quarterlyPrices[member.type];

            }

            let end = new Date(member.start + "T12:00:00");

            end.setDate(end.getDate() + member.duration);

            member.end = end.toISOString().slice(0, 10);

            break;
        }
    }

    saveMembers(members);

    clearEmployeeForm();

    showEmployees();

    document.getElementById("registerResult").innerText =
        "تم تعديل بيانات العضو بنجاح";
}
function deleteMember(id) {

    if (!confirm("هل تريد حذف هذا العضو؟")) {
        return;
    }

    let members = getMembers();

    for (let i = 0; i < members.length; i++) {

        if (members[i].id == id) {

            members.splice(i, 1);

            break;
        }
    }

    saveMembers(members);

    clearEmployeeForm();

    showEmployees();
}
function renewMember(id) {

    let members = getMembers();

    for (let i = 0; i < members.length; i++) {

        if (members[i].id == id) {

            let member = members[i];

            if (getStatus(member) != "منتهي") {

                alert("يمكن تجديد الاشتراك بعد انتهائه");

                return;
            }

            if (!confirm("هل تريد تجديد اشتراك العضو؟")) {
                return;
            }

            let date = new Date();

            date.setHours(12, 0, 0, 0);

            member.start = date.toISOString().slice(0, 10);

            date.setDate(date.getDate() + member.duration);

            member.end = date.toISOString().slice(0, 10);

            break;
        }
    }

    saveMembers(members);

    showEmployees();
}
function clearEmployeeForm() {

    document.getElementById("employeeForm").reset();

    document.getElementById("editId").value = "";

    document.getElementById("formTitle").innerText =
        "إضافة عضو جديد";

    document.getElementById("registerResult").innerText = "";
}
// حفظ استفسارات التواصل

function sendMessage(event) {

    event.preventDefault();

    let name = document.getElementById("contactName").value;

    let email = document.getElementById("contactEmail").value;

    let subject = document.getElementById("contactSubject").value;

    let message = document.getElementById("contactMessage").value;

    let messages = JSON.parse(
        localStorage.getItem("gymcore_messages")
    );

    if (messages == null) {
        messages = [];
    }

    let newMessage = {
        name: name,
        email: email,
        subject: subject,
        message: message
    };

    messages.push(newMessage);

    localStorage.setItem(
        "gymcore_messages",
        JSON.stringify(messages)
    );

    document.getElementById("contactResult").innerText =
        "تم حفظ استفسارك بنجاح";

    event.target.reset();
}
