import { Octokit } from "@octokit/rest";

export interface Commit {
  repo: string;
  message: string;
  date: string;
  url: string;
}

export interface Repo {
  id: number;
  name: string;
  full_name: string;
  owner: string;
}

export function getOctokit(accessToken: string) {
  return new Octokit({
    auth: accessToken,
  });
}

export async function getUserRepos(accessToken: string): Promise<Repo[]> {
  const octokit = getOctokit(accessToken);
  const repos: Repo[] = [];

  let page = 1;
  const perPage = 100;

  while (true) {
    const response = await octokit.repos.listForAuthenticatedUser({
      type: "owner",
      per_page: perPage,
      page,
      sort: "updated",
    });

    if (response.data.length === 0) break;

    for (const repo of response.data) {
      if (!repo.fork) {
        repos.push({
          id: repo.id,
          name: repo.name,
          full_name: repo.full_name,
          owner: repo.owner.login,
        });
      }
    }

    if (response.data.length < perPage) break;
    page++;
  }

  return repos;
}

export async function getCommitsInRange(
  accessToken: string,
  repo: Repo,
  startDate: Date,
  endDate: Date
): Promise<Commit[]> {
  const octokit = getOctokit(accessToken);
  const commits: Commit[] = [];

  let page = 1;
  const perPage = 100;

  while (true) {
    try {
      const response = await octokit.repos.listCommits({
        owner: repo.owner,
        repo: repo.name,
        author: undefined,
        since: startDate.toISOString(),
        until: endDate.toISOString(),
        per_page: perPage,
        page,
      });

      if (response.data.length === 0) break;

      for (const commit of response.data) {
        const commitDate = new Date(commit.commit.author!.date!);
        if (commitDate >= startDate && commitDate <= endDate) {
          commits.push({
            repo: repo.full_name,
            message: commit.commit.message.split("\n")[0],
            date: commitDate.toISOString(),
            url: commit.html_url,
          });
        }
      }

      if (response.data.length < perPage) break;
      page++;

      if (page > 10) break;
    } catch (error) {
      console.error(`Error fetching commits for ${repo.full_name}:`, error);
      break;
    }
  }

  return commits;
}

export async function getAllCommitsInRange(
  accessToken: string,
  startDate: Date,
  endDate: Date
): Promise<Commit[]> {
  const repos = await getUserRepos(accessToken);
  const allCommits: Commit[] = [];

  for (const repo of repos) {
    try {
      const commits = await getCommitsInRange(
        accessToken,
        repo,
        startDate,
        endDate
      );
      allCommits.push(...commits);
    } catch (error) {
      console.error(`Error processing repo ${repo.full_name}:`, error);
    }
  }

  allCommits.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return allCommits;
}

export function getWeekRange(date: Date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);

  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return {
    start: monday,
    end: sunday,
    startStr: monday.toISOString().split("T")[0],
    endStr: sunday.toISOString().split("T")[0],
  };
}
