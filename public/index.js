const customerList = document.getElementById("customer-list");
const personForm = document.getElementById("person-form");
const customerIdInput = document.getElementById("customer-id");
const firstNameInput = document.getElementById("first-name");
const lastNameInput = document.getElementById("last-name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const birthDateInput = document.getElementById("birth-date");
const saveBtn = document.getElementById("save-btn");
const updateBtn = document.getElementById("update-btn");
const deleteBtn = document.getElementById("delete-btn");
const clearBtn = document.getElementById("clear-btn");
const formStatus = document.getElementById("form-status");

let selectedCustomerId = null;

function getFormData() {
  return {
    first_name: firstNameInput.value.trim(),
    last_name: lastNameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    birth_date: birthDateInput.value || null
  };
}

function resetForm() {
  selectedCustomerId = null;
  customerIdInput.value = "";
  personForm.reset();
  saveBtn.disabled = false;
  updateBtn.disabled = true;
  deleteBtn.disabled = true;
  formStatus.textContent = "";
}

function fillForm(person) {
  selectedCustomerId = person.id;
  customerIdInput.value = person.id;
  firstNameInput.value = person.first_name || "";
  lastNameInput.value = person.last_name || "";
  emailInput.value = person.email || "";
  phoneInput.value = person.phone || "";
  birthDateInput.value = person.birth_date ? person.birth_date.split("T")[0] : "";

  saveBtn.disabled = true;
  updateBtn.disabled = false;
  deleteBtn.disabled = false;
  formStatus.textContent = `Selected customer: ${person.first_name} ${person.last_name}`;
}

function showMessage(message, isError = false) {
  formStatus.textContent = message;
  formStatus.classList.toggle("error-text", isError);
}

async function loadCustomers() {
  try {
    const res = await fetch("/api/persons");

    if (!res.ok) {
      throw new Error("Failed to fetch customers");
    }

    const data = await res.json();
    customerList.innerHTML = "";

    if (data.length === 0) {
      customerList.innerHTML = "<p>No customers found.</p>";
      return;
    }

    data.forEach((person) => {
      const div = document.createElement("div");
      div.className = "customer-card";

      if (selectedCustomerId === person.id) {
        div.classList.add("selected");
      }

      div.innerHTML = `
        <strong>${person.first_name} ${person.last_name}</strong><br>
        Email: ${person.email}<br>
        Phone: ${person.phone || "-"}<br>
        Birth date: ${person.birth_date ? person.birth_date.split("T")[0] : "-"}
      `;

      div.addEventListener("click", () => {
        fillForm(person);
        loadCustomers();
      });

      customerList.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    customerList.innerHTML = "<p class='error-text'>Error loading customers.</p>";
  }
}

personForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = getFormData();

  try {
    const res = await fetch("/api/persons", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.error || "Failed to add customer");
    }

    showMessage("Customer added successfully.");
    resetForm();
    await loadCustomers();
  } catch (err) {
    console.error(err);
    showMessage(err.message, true);
  }
});

updateBtn.addEventListener("click", async () => {
  if (!selectedCustomerId) {
    showMessage("Select a customer first.", true);
    return;
  }

  const payload = getFormData();

  try {
    const res = await fetch(`/api/persons/${selectedCustomerId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.error || "Failed to update customer");
    }

    showMessage("Customer updated successfully.");
    resetForm();
    await loadCustomers();
  } catch (err) {
    console.error(err);
    showMessage(err.message, true);
  }
});

deleteBtn.addEventListener("click", async () => {
  if (!selectedCustomerId) {
    showMessage("Select a customer first.", true);
    return;
  }

  const confirmed = window.confirm("Are you sure you want to delete this customer?");
  if (!confirmed) return;

  try {
    const res = await fetch(`/api/persons/${selectedCustomerId}`, {
      method: "DELETE"
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.error || "Failed to delete customer");
    }

    showMessage("Customer deleted successfully.");
    resetForm();
    await loadCustomers();
  } catch (err) {
    console.error(err);
    showMessage(err.message, true);
  }
});

clearBtn.addEventListener("click", () => {
  resetForm();
});

resetForm();
loadCustomers();