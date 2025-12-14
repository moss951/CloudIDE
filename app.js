require.config({
    paths: {
    vs: "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs"
    }
});

let editor;
require(['vs/editor/editor.main'], function () {
  editor = monaco.editor.create(document.getElementById('editor'), {
    value: "console.log('Hello');",
    language: "javascript",
    theme: "vs-dark"
  });
});

const output = document.getElementById("output");
const log = createConsole(output);
const run = document.getElementById("run");
const save = document.getElementById("save");
const fileName = document.getElementById("file-name");
const list = document.getElementById("list");
const fileList = document.getElementById("file-list");
const openFile = document.getElementById("open");
const createUser = document.getElementById("create");
const login = document.getElementById("login");
const listUsers = document.getElementById("list-users");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");

let token = "";

function createConsole(output) {
  return {
    log: (...msg) => {
      output.textContent += msg.join(" ") + "\n";
    },
    error: (...msg) => {
      output.textContent += "ERROR: " + msg.join(" ") + "\n";
    },
    clear: () => {
      output.textContent = "";
    }
  };
}

run.onclick = async () => {
  log.clear();
  const code = editor.getValue();

  const result = await fetch("https://2wdji41x3f.execute-api.us-east-2.amazonaws.com/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code })
  });

  const data = await result.json();

  if (data.output) {
    log.log(data.output);
  } else {
    log.error(data.error);
  }
};

save.onclick = async() => {
  const code = editor.getValue();

  const result = await fetch("https://2wdji41x3f.execute-api.us-east-2.amazonaws.com/save", {
    method: "PUT",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify({ 
      code: code,
      name: fileName.value
    })
  });

  const data = await result.json();

  if (data.message) {
    log.log(data.message);
  } else {
    log.error(data.error);
  }
}

openFile.onclick = async() => {
  const result = await fetch("https://2wdji41x3f.execute-api.us-east-2.amazonaws.com/open", {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify({
      name: fileName.value,
    })
  });

  const data = await result.json();

  if (data.code !== undefined) {
    editor.setValue(data.code);
    log.log("Opened " + fileName.value + ".js");
  } else {
    log.error(data.error);
  }
}

list.onclick = async() => {
  const result = await fetch("https://2wdji41x3f.execute-api.us-east-2.amazonaws.com/list", {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });

  const data = await result.json();
  log.log(data.files.join("\n"));
}

createUser.onclick = async() => {
  const result = await fetch("https://2wdji41x3f.execute-api.us-east-2.amazonaws.com/createUser", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: usernameInput.value,
      password: passwordInput.value
    })
  });

  const data = await result.json();

  if (data.message) {
    log.log(data.message);
  } else {
    log.error(data.error);
  }
}

login.onclick = async() => {
  const result = await fetch("https://2wdji41x3f.execute-api.us-east-2.amazonaws.com/loginUser", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: usernameInput.value,
      password: passwordInput.value
    })
  });

  const data = await result.json();

  if (data.message) {
    log.log(data.message);
    
    if (data.success) {
      token = data.token;
    }
  } else {
    log.error(data.error);
  }
}

listUsers.onclick = async() => {
  const result = await fetch("https://2wdji41x3f.execute-api.us-east-2.amazonaws.com/listUsers", {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });

  const data = await result.json();
  const usernames = data.message.map(u => u.username);
  log.log(usernames.join("\n"));
}