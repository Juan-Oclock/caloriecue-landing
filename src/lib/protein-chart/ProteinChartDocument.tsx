import React from "react";
import { Document, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { registerFonts } from "../cheat-sheet/assets";
import { chartSlug, groups, ranked, serving, source, type Size } from "./data";

registerFonts();
const ink = "#302720";
const coral = "#AF4024";
const green = "#245444";
const styles = StyleSheet.create({
  page: { paddingHorizontal: 32, paddingTop: 30, fontFamily: "Inter", fontSize: 9, color: ink },
  masthead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  brand: { fontSize: 14, letterSpacing: -0.6, fontWeight: 700 },
  eyebrow: { fontSize: 8, letterSpacing: 1, fontWeight: 700 },
  title: { fontSize: 27, fontWeight: 700, letterSpacing: -1, marginBottom: 4 },
  intro: { fontSize: 10, color: "#5F554E", lineHeight: 1.4, marginBottom: 13 },
  header: {
    flexDirection: "row",
    paddingHorizontal: 7,
    paddingVertical: 7,
    fontWeight: 700,
    fontSize: 8,
    backgroundColor: ink,
    color: "#FFFFFF",
  },
  food: { width: "48%", flexDirection: "row", alignItems: "center" },
  number: { width: "10%", textAlign: "right" },
  example: { width: "22%", textAlign: "right" },
  section: { fontWeight: 700, fontSize: 10, paddingHorizontal: 7, paddingVertical: 5 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 7,
    borderBottomWidth: 0.5,
    borderColor: "#E5DDD4",
  },
  link: { textDecoration: "none", color: ink, fontWeight: 600 },
  note: { marginTop: 10, padding: 9, backgroundColor: "#F7F4EF", borderRadius: 6 },
  footer: {
    position: "absolute",
    left: 32,
    right: 32,
    bottom: 27,
    fontSize: 8,
    color: "#64584E",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

export function ProteinChartDocument({ size }: { size: Size }) {
  return (
    <Document title="Protein chart per 100g | 50 foods" author="CalorieCue Team">
      {[0, 1].map((index) => {
        const accent = index ? green : coral;
        const tint = index ? "#E1EFE8" : "#FBE6D9";
        return (
          <Page key={index} size={size} style={styles.page}>
            <View style={styles.masthead}>
              <Text style={[styles.brand, { color: accent }]}>CalorieCue</Text>
              <Text style={[styles.eyebrow, { color: accent }]}>
                FOOD REFERENCE / 0{index + 1} OF 02
              </Text>
            </View>
            <Text style={styles.title}>Protein per 100 g</Text>
            <Text style={styles.intro}>
              {index
                ? "Compare plant foods by edible weight. Weigh cooked beans after draining them and seeds without shells."
                : "Compare meat, seafood, eggs and dairy by edible weight. Match the preparation to the food on your scale."}
            </Text>
            <View style={styles.header}>
              <Text style={styles.food}>FOOD / PREPARATION</Text>
              <Text style={styles.number}>PROTEIN</Text>
              <Text style={styles.number}>KCAL</Text>
              <Text style={styles.number}>FAT</Text>
              <Text style={styles.example}>PORTION → PROTEIN</Text>
            </View>
            {groups.slice(index * 3, index * 3 + 3).map((group) => (
              <View key={group}>
                <Text style={[styles.section, { backgroundColor: tint, color: accent }]}>{group}</Text>
                {ranked
                  .filter((f) => f.group === group)
                  .map((food) => {
                    const per = serving(food, 100);
                    return (
                      <View
                        key={food.fdcId}
                        style={[styles.row, { height: size === "A4" ? 20.6 : 18.7 }]}
                      >
                        <View style={styles.food}>
                          <Link style={styles.link} src={source(food)}>
                            {food.name}
                          </Link>
                          <Text style={{ fontSize: 8, color: "#665D54" }}> / {food.state}</Text>
                        </View>
                        <Text style={[styles.number, { color: accent, fontWeight: 700 }]}>
                          {per.protein} g
                        </Text>
                        <Text style={styles.number}>{per.kcal}</Text>
                        <Text style={styles.number}>{per.fat} g</Text>
                        <Text style={styles.example}>
                          {food.portion} g → {serving(food, food.portion).protein} g
                        </Text>
                      </View>
                    );
                  })}
              </View>
            ))}
            <View style={styles.note}>
              <Text style={{ fontWeight: 700, marginBottom: 4 }}>
                Your portion in grams ÷ 100 × protein per 100 g = grams of protein
              </Text>
              <Text>
                {index
                  ? "150 g of boiled lentils gives about 13.5 g of protein."
                  : "120 g of roasted chicken breast gives about 37.2 g of protein."}{" "}
                Portions are examples. Values are rounded.
              </Text>
            </View>
            <View style={styles.footer}>
              <Text>USDA FoodData Central, SR Legacy. Select a food name for its record.</Text>
              <Link
                style={{ color: accent, fontWeight: 700 }}
                src={`https://caloriecue.app/blog/${chartSlug}`}
              >
                Open the portion calculator
              </Link>
            </View>
          </Page>
        );
      })}
    </Document>
  );
}
