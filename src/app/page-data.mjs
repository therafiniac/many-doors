export function readPageData(id) {
  return JSON.parse(document.getElementById(id).textContent);
}

export const experienceId = document.body.dataset.experience;
