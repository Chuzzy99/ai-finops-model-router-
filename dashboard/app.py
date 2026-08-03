# dashboard/app.py
import streamlit as st
import sqlite3
import pandas as pd

# Set up the page layout
st.set_page_config(page_title="Router Analytics", layout="wide")
st.title("🧠 LLM Router Analytics Dashboard")

# Helper function to get data from SQLite
def get_data():
    conn = sqlite3.connect("router_logs.db")
    df = pd.read_sql_query("SELECT * FROM logs", conn)
    conn.close()
    return df

# Load the data
df = get_data()

# Check if we have any data yet
if df.empty:
    st.warning("No logs found! Go to the API (/docs) and send some prompts first.")
else:
    # --- TOP METRICS ---
    st.subheader("📊 Key Metrics")
    
    col1, col2, col3, col4 = st.columns(4)
    
    total_requests = len(df)
    easy_requests = len(df[df['routing_decision'] == 'easy'])
    hard_requests = len(df[df['routing_decision'] == 'hard'])
    total_cost = df['cost_usd'].sum()
    avg_latency = df['latency_seconds'].mean()

    col1.metric("Total Requests", total_requests)
    col2.metric("Easy Routed", easy_requests)
    col3.metric("Hard Routed", hard_requests)
    col4.metric("Total Cost (USD)", f"${total_cost:.5f}")

    # --- CHARTS ---
    st.subheader("📈 Visual Breakdown")
    
    chart_col1, chart_col2 = st.columns(2)
    
    with chart_col1:
        st.write("**Routing Distribution**")
        # Pie chart showing Easy vs Hard
        st.bar_chart(df['routing_decision'].value_counts())

    with chart_col2:
        st.write("**Latency per Request (seconds)**")
        # Line chart showing how fast each request was
        st.line_chart(df['latency_seconds'])

    # --- RAW DATA LOG ---
    st.subheader("📋 Raw Request Log")
    # Show the actual data table at the bottom
    st.dataframe(df.sort_values(by='id', ascending=False), use_container_width=True)