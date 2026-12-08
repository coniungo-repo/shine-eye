// Loaded on demand and never hot-reloaded, so it can export a function next to its component.
/* oxlint-disable react/only-export-components */
import { Document, Page, pdf, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Plain } from "./plain";

const s = StyleSheet.create({
	page: { paddingTop: 48, paddingBottom: 48, paddingHorizontal: 54, fontFamily: "Helvetica", fontSize: 10.5, lineHeight: 1.4, color: "#111111" },
	name: { fontFamily: "Helvetica-Bold", fontSize: 20, lineHeight: 1.2 },
	contact: { marginTop: 4, fontSize: 10 },
	section: { marginTop: 16 },
	heading: {
		fontFamily: "Helvetica-Bold",
		fontSize: 10.5,
		letterSpacing: 0.8,
		textTransform: "uppercase",
		paddingBottom: 3,
		borderBottomWidth: 0.75,
		borderBottomColor: "#111111",
		marginBottom: 6,
	},
	entry: { marginBottom: 7 },
	entryHead: { flexDirection: "row", justifyContent: "space-between" },
	entryTitle: { fontFamily: "Helvetica-Bold", flexShrink: 1, paddingRight: 12 },
	point: { flexDirection: "row", marginTop: 2 },
	dash: { width: 10 },
	pointText: { flex: 1 },
});

function Cv({ plain }: { plain: Plain }) {
	return (
		<Document title={`${plain.name} CV`} author={plain.name} creator="Shine Eye" producer="Shine Eye">
			<Page size="A4" style={s.page}>
				<Text style={s.name}>{plain.name}</Text>
				{plain.contact.length > 0 && <Text style={s.contact}>{plain.contact.join(" · ")}</Text>}
				{plain.sections.map((sec) => (
					<View key={sec.key} style={s.section}>
						<Text style={s.heading} minPresenceAhead={40}>
							{sec.title}
						</Text>
						{sec.blocks.map((b, i) => {
							if (b.kind === "text") return <Text key={i}>{b.text}</Text>;
							if (b.kind === "lines") return b.items.map((it) => <Text key={it}>{it}</Text>);
							return (
								<View key={i} style={s.entry} wrap={b.points.length > 6}>
									<View style={s.entryHead}>
										<Text style={s.entryTitle}>{b.title}</Text>
										<Text>{b.dates}</Text>
									</View>
									{b.points.map((p) => (
										<View key={p} style={s.point}>
											<Text style={s.dash}>–</Text>
											<Text style={s.pointText}>{p}</Text>
										</View>
									))}
								</View>
							);
						})}
					</View>
				))}
			</Page>
		</Document>
	);
}

export async function makePdf(plain: Plain): Promise<Blob> {
	return pdf(<Cv plain={plain} />).toBlob();
}
