const books = [];
const STORAGE_KEY = "books-data";
const RENDER_EVENT = "render-book";
let editingBookId = null;

document.addEventListener("DOMContentLoaded", () => {
  const bookForm = document.getElementById("bookForm");
  const searchForm = document.getElementById("searchBook");
  const checklistButton = document.getElementById("bookFormIsComplete");
  const clearButton = document.getElementById("clearSearch");
  const cancelEditButton = document.getElementById("cancelEdit");

  bookForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (editingBookId !== null) {
      editBook(editingBookId);
    } else {
      addBook();
    }
    bookForm.reset();
    document.getElementById("isCompleteText").innerText =
      "Belum selesai dibaca";
  });

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchBook();
  });

  checklistButton.addEventListener("click", () => {
    const isCompleteText = document.getElementById("isCompleteText");
    if (checklistButton.checked) {
      isCompleteText.innerText = "Selesai dibaca";
    } else {
      isCompleteText.innerText = "Belum selesai dibaca";
    }
  });

  cancelEditButton.addEventListener("click", () => {
    bookForm.reset();
    cancelBookEdit();
  });

  clearButton.addEventListener("click", () => {
    document.getElementById("searchBook").reset();
    document.dispatchEvent(new Event(RENDER_EVENT));
    clearButton.disabled = true;
  });

  if (isStorageExist()) {
    loadData();
  } else {
    alert("Browser tidak didukung dengan local storage!");
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
});

function isStorageExist() {
  return typeof Storage !== "undefined";
}

function addBook() {
  const id = generateId();
  const title = document.getElementById("bookFormTitle").value;
  const author = document.getElementById("bookFormAuthor").value;
  const year = parseInt(document.getElementById("bookFormYear").value);
  const isComplete = document.getElementById("bookFormIsComplete").checked;

  const newBook = { id, title, author, year, isComplete };
  books.push(newBook);

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function saveData() {
  if (isStorageExist()) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }
}

function loadData() {
  let booksData = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (booksData !== null) {
    books.push(...booksData);
  }
}

document.addEventListener(RENDER_EVENT, () => {
  const incompleteBookContainer = document.getElementById("incompleteBookList");
  incompleteBookContainer.innerHTML = "";

  const completeBookContainer = document.getElementById("completeBookList");
  completeBookContainer.innerHTML = "";

  for (const item of books) {
    const bookElement = makeBookElement(item);
    if (!item.isComplete) {
      incompleteBookContainer.append(bookElement);
    } else {
      completeBookContainer.append(bookElement);
    }
  }
});

function makeBookElement(bookItem) {
  const bookId = document.createElement("div");
  bookId.setAttribute("data-bookid", bookItem.id);
  bookId.setAttribute("class", "bookData");
  bookId.setAttribute("data-testid", "bookItem");

  const bookTitle = document.createElement("h3");
  bookTitle.setAttribute("data-testid", "bookItemTitle");
  bookTitle.innerText = bookItem.title;

  const bookAuthor = document.createElement("p");
  bookAuthor.setAttribute("data-testid", "bookItemAuthor");
  bookAuthor.innerText = `Penulis: ${bookItem.author}`;

  const bookYear = document.createElement("p");
  bookYear.setAttribute("data-testid", "bookItemYear");
  bookYear.innerText = `Tahun: ${bookItem.year}`;

  const completeButton = document.createElement("button");

  if (!bookItem.isComplete) {
    completeButton.setAttribute("data-testid", "bookItemIsCompleteButton");
    completeButton.innerText = "Selesai dibaca";

    completeButton.addEventListener("click", () => {
      addBookToCompleteList(bookItem.id);
    });
  } else {
    completeButton.setAttribute("data-testid", "bookItemIsCompleteButton");
    completeButton.innerText = "Belum Selesai dibaca";

    completeButton.addEventListener("click", () => {
      addBookToIncompleteList(bookItem.id);
    });
  }

  const removeButton = document.createElement("button");
  removeButton.setAttribute("data-testid", "bookItemDeleteButton");
  removeButton.innerText = "Hapus Buku";

  removeButton.addEventListener("click", () => {
    removeBook(bookItem.id);
  });

  const editButton = document.createElement("button");
  editButton.setAttribute("data-testid", "bookItemEditButton");
  editButton.innerText = "Edit Buku";

  editButton.addEventListener("click", () => {
    editData(bookItem.id);
  });

  const buttonContainer = document.createElement("div");

  buttonContainer.append(completeButton, removeButton, editButton);
  bookId.append(bookTitle, bookAuthor, bookYear, buttonContainer);

  return bookId;
}

function addBookToCompleteList(bookId) {
  const bookItem = books.find((book) => book.id === bookId);

  bookItem.isComplete = true;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function addBookToIncompleteList(bookId) {
  const bookItem = books.find((book) => book.id === bookId);

  bookItem.isComplete = false;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function removeBook(bookId) {
  const bookIndex = books.findIndex((book) => bookId === book.id);
  books.splice(bookIndex, 1);

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function editData(bookId) {
  document.getElementById("addBookTitle").innerText = "Edit Buku";

  const bookItem = books.find((book) => book.id === bookId);
  const bookTitle = document.getElementById("bookFormTitle");
  bookTitle.value = bookItem.title;
  const bookAuthor = document.getElementById("bookFormAuthor");
  bookAuthor.value = bookItem.author;
  const bookYear = document.getElementById("bookFormYear");
  bookYear.value = bookItem.year;
  const bookIsComplete = document.getElementById("bookFormIsComplete");
  bookIsComplete.checked = bookItem.isComplete;

  const addButton = document.getElementById("bookFormSubmit");
  addButton.disabled = true;

  const editButton = document.getElementById("editBook");
  editButton.disabled = false;

  const cancelEditButton = document.getElementById("cancelEdit");
  cancelEditButton.disabled = false;

  editingBookId = bookId;
}

function editBook(bookId) {
  const bookItem = books.find((book) => book.id === bookId);

  bookItem.title = document.getElementById("bookFormTitle").value;
  bookItem.author = document.getElementById("bookFormAuthor").value;
  bookItem.year = parseInt(document.getElementById("bookFormYear").value);
  bookItem.isComplete = document.getElementById("bookFormIsComplete").checked;

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();

  editingBookId = null;
  document.getElementById("editBook").disabled = true;
  document.getElementById("cancelEdit").disabled = true;
  document.getElementById("bookFormSubmit").disabled = false;
  document.getElementById("addBookTitle").innerText = "Tambah Buku";
}

function cancelBookEdit() {
  editingBookId = null;
  document.getElementById("editBook").disabled = true;
  document.getElementById("cancelEdit").disabled = true;
  document.getElementById("bookFormSubmit").disabled = false;
  document.getElementById("addBookTitle").innerText = "Tambah Buku";
}

function generateId() {
  return new Date().getTime();
}

function searchBook() {
  const searchQuery = document.getElementById("searchBookTitle").value;

  if (!searchQuery) {
    document.dispatchEvent(new Event(RENDER_EVENT));
    return;
  }

  const bookSearched = books.filter((book) =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  renderSearchedBook(bookSearched);
}

function renderSearchedBook(searchedItem) {
  const incompleteBookContainer = document.getElementById("incompleteBookList");
  incompleteBookContainer.innerHTML = "";

  const completeBookContainer = document.getElementById("completeBookList");
  completeBookContainer.innerHTML = "";

  for (const item of searchedItem) {
    const bookElement = makeBookElement(item);
    if (!item.isComplete) {
      incompleteBookContainer.append(bookElement);
    } else {
      completeBookContainer.append(bookElement);
    }
  }

  document.getElementById("clearSearch").disabled = false;
}
