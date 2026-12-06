const form = document.getElementById("uploadForm"); 

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const description = document.getElementById("description").value;
  const image = document.getElementById("image").files[0];
  console.log(description);
  console.log(image)
});