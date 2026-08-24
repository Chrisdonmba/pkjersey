document.addEventListener("DOMContentLoaded", () => {

    const fileInput = document.getElementById("fileInput");
    const previewImg = document.getElementById("previewImg");
    const dropZone = document.getElementById("dropZone");
    const thumbnailContainer = document.querySelector(".grid.grid-cols-4");

    let selectedFiles = [];

    // CLICKABLE UPLOAD
    dropZone.addEventListener("click", () => {
        fileInput.click();
    });

    // FILE SELECT
    fileInput.addEventListener("change", function () {

        const files = Array.from(this.files);

        if (files.length === 0) return;

        selectedFiles = files;

        // Show first image as main preview
        const firstImage = URL.createObjectURL(files[0]);
        previewImg.src = firstImage;

        // CLEAR OLD THUMBNAILS (except add button)
        const thumbnails = thumbnailContainer.querySelectorAll(".thumb");
        thumbnails.forEach(t => t.remove());

        // ADD NEW THUMBNAILS
        files.forEach((file, index) => {

            const url = URL.createObjectURL(file);

            const div = document.createElement("div");
            div.className =
                "thumb aspect-square bg-surface border-2 border-outline-variant rounded-lg overflow-hidden cursor-pointer";

            div.innerHTML = `
                <img src="${url}" class="w-full h-full object-cover" />
            `;

            div.addEventListener("click", () => {
                previewImg.src = url;
            });

            thumbnailContainer.prepend(div);
        });

    });

});