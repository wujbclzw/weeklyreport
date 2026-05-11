import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAllCommitsInRange, getWeekRange } from "@/lib/github";
import { summarizeCommits, generateMarkdownReport } from "@/lib/volcengine";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || !session?.accessToken) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const accessToken = session.accessToken as string;
    const { searchParams } = new URL(request.url);
    const weekParam = searchParams.get("week");

    let targetDate: Date;
    if (weekParam) {
      targetDate = new Date(weekParam);
      if (isNaN(targetDate.getTime())) {
        return NextResponse.json(
          { error: "Invalid week parameter. Use YYYY-MM-DD format." },
          { status: 400 }
        );
      }
    } else {
      targetDate = new Date();
    }

    const weekRange = getWeekRange(targetDate);

    const commits = await getAllCommitsInRange(
      accessToken,
      weekRange.start,
      weekRange.end
    );

    let summary = "";
    if (commits.length > 0) {
      try {
        summary = await summarizeCommits(commits);
      } catch (error) {
        console.error("AI summarization failed:", error);
        summary = `本周共提交了 ${commits.length} 个 commit。`;
      }
    } else {
      summary = "本周暂无提交记录。";
    }

    const markdown = generateMarkdownReport(
      weekRange.startStr,
      weekRange.endStr,
      commits,
      summary
    );

    return NextResponse.json({
      period: {
        start: weekRange.startStr,
        end: weekRange.endStr,
      },
      commits,
      summary,
      markdown,
      commitCount: commits.length,
    });
  } catch (error) {
    console.error("Report generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    );
  }
}
