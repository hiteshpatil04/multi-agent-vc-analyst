import os
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    ListFlowable,
    ListItem,
)

from app.core.config import settings


def _styles():
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="SectionHeading",
            parent=styles["Heading2"],
            textColor=colors.HexColor("#1a237e"),
            spaceBefore=16,
            spaceAfter=6,
        )
    )
    styles.add(
        ParagraphStyle(
            name="ReportTitle",
            parent=styles["Title"],
            textColor=colors.HexColor("#0d1333"),
        )
    )
    return styles


def generate_investment_report_pdf(startup_name: str, analysis, output_dir: str | None = None) -> str:
    """
    Renders the full investment report as a PDF using ReportLab.
    `analysis` is the Analysis ORM object (or any object with matching attrs).
    Returns the absolute path to the generated PDF.
    """
    output_dir = output_dir or settings.REPORTS_DIR
    os.makedirs(output_dir, exist_ok=True)
    filename = f"investment_report_startup_{analysis.startup_id}.pdf"
    path = os.path.join(output_dir, filename)

    styles = _styles()
    doc = SimpleDocTemplate(path, pagesize=letter, topMargin=0.75 * inch, bottomMargin=0.75 * inch)
    story = []

    story.append(Paragraph(f"Investment Analysis Report", styles["ReportTitle"]))
    story.append(Paragraph(startup_name, styles["Heading3"]))
    story.append(Spacer(1, 12))

    # Score box
    score = analysis.investment_score if analysis.investment_score is not None else 0
    score_table = Table(
        [["Investment Score", f"{score:.1f} / 100"],
         ["Recommendation", analysis.final_recommendation or "N/A"]],
        colWidths=[2.5 * inch, 3.5 * inch],
    )
    score_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#e8eaf6")),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("FONTSIZE", (0, 0), (-1, -1), 11),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(score_table)
    story.append(Spacer(1, 16))

    def add_section(title, text):
        story.append(Paragraph(title, styles["SectionHeading"]))
        story.append(Paragraph((text or "N/A").replace("\n", "<br/>"), styles["BodyText"]))

    add_section("Executive Summary", analysis.executive_summary)
    add_section("Market Analysis", analysis.market_analysis)
    add_section("Financial Analysis", analysis.financial_analysis)
    add_section("Product Analysis", analysis.product_analysis)
    add_section("Competition Analysis", analysis.competition_analysis)
    add_section("Risk Analysis", analysis.risk_analysis)
    add_section("Score Explanation", analysis.score_explanation)

    story.append(Paragraph("Pros", styles["SectionHeading"]))
    pros = analysis.pros or []
    story.append(
        ListFlowable([ListItem(Paragraph(p, styles["BodyText"])) for p in pros], bulletType="bullet")
    )

    story.append(Paragraph("Cons", styles["SectionHeading"]))
    cons = analysis.cons or []
    story.append(
        ListFlowable([ListItem(Paragraph(c, styles["BodyText"])) for c in cons], bulletType="bullet")
    )

    add_section("Final Recommendation", analysis.final_recommendation)

    doc.build(story)
    return path
