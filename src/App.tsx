import { useMemo, useReducer } from "react";
import questionsData from "./data/questions.json";
import RubyText from "./components/RubyText";
import YubiReaction from "./components/YubiReaction";

type AgeBand = "4-6" | "7-9" | "10-12";
type Theme = "hygiene_sleep_food" | "illness" | "body";

type Question = {
  id: string;
  age_band: AgeBand;
  theme: Theme;
  question: string;
  choices: [string, string, string];
  answer_index: 0 | 1 | 2;
  explain: string;
  mistake_tip?: string;
  correct_comment: string;
  wrong_comment: string;
  difficulty: "easy" | "normal" | "hard";
};

type Screen = "home" | "select" | "quiz" | "result";

type State = {
  screen: Screen;
  ageBand: AgeBand | null;
  theme: Theme | null;
  questions: Question[];
  currentIndex: number;
  score: number;
  answerState: "idle" | "correct" | "wrong";
  selectedIndex: number | null;
};

type Action =
  | { type: "START" }
  | { type: "SET_AGE"; ageBand: AgeBand }
  | { type: "SET_THEME"; theme: Theme }
  | { type: "BEGIN_QUIZ"; questions: Question[] }
  | { type: "ANSWER"; isCorrect: boolean; selectedIndex: number }
  | { type: "NEXT" }
  | { type: "RESTART"; questions: Question[] }
  | { type: "BACK_HOME" };

const initialState: State = {
  screen: "home",
  ageBand: null,
  theme: null,
  questions: [],
  currentIndex: 0,
  score: 0,
  answerState: "idle",
  selectedIndex: null
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "START":
      return { ...initialState, screen: "select" };
    case "SET_AGE":
      return { ...state, ageBand: action.ageBand };
    case "SET_THEME":
      return { ...state, theme: action.theme };
    case "BEGIN_QUIZ":
      return {
        ...state,
        screen: "quiz",
        questions: action.questions,
        currentIndex: 0,
        score: 0,
        answerState: "idle",
        selectedIndex: null
      };
    case "ANSWER":
      return {
        ...state,
        answerState: action.isCorrect ? "correct" : "wrong",
        selectedIndex: action.selectedIndex,
        score: action.isCorrect ? state.score + 1 : state.score
      };
    case "NEXT": {
      const nextIndex = state.currentIndex + 1;
      if (nextIndex >= state.questions.length) {
        return { ...state, screen: "result", answerState: "idle", selectedIndex: null };
      }
      return {
        ...state,
        currentIndex: nextIndex,
        answerState: "idle",
        selectedIndex: null
      };
    }
    case "RESTART":
      return {
        ...state,
        screen: "quiz",
        questions: action.questions,
        currentIndex: 0,
        score: 0,
        answerState: "idle",
        selectedIndex: null
      };
    case "BACK_HOME":
      return { ...initialState };
    default:
      return state;
  }
}

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickQuestions(ageBand: AgeBand, theme: Theme) {
  const pool = (questionsData as Question[]).filter(
    (q) => q.age_band === ageBand && q.theme === theme
  );
  return shuffle(pool).slice(0, Math.min(5, pool.length));
}

function playSfx(kind: "correct" | "wrong") {
  const file = kind === "correct" ? "/sfx/correct.mp3" : "/sfx/wrong.mp3";
  const audio = new Audio(file);
  audio.volume = 0.35;
  audio.play().catch(() => {
    // No-op if audio file is missing or blocked by autoplay policy.
  });
}

function getThemeLabel(theme: Theme, ageBand: AgeBand | null) {
  if (ageBand === "4-6") {
    if (theme === "hygiene_sleep_food") return "てあらい・すいみん・しょくじ";
    if (theme === "illness") return "かぜ・いんふるなどのびょうき";
    return "からだのしくみ";
  }
  if (ageBand === "7-9") {
    if (theme === "hygiene_sleep_food") return "手あらい・睡眠・食事";
    if (theme === "illness") return "かぜ・インフルなどの病気";
    return "からだのしくみ";
  }
  if (theme === "hygiene_sleep_food") return "手洗い・睡眠・食事";
  if (theme === "illness") return "かぜ・インフルなどの病気";
  return "からだのしくみ";
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const currentQuestion = useMemo(() => {
    return state.questions[state.currentIndex];
  }, [state.questions, state.currentIndex]);
  const totalCount = state.questions.length || 5;

  const canStart = state.ageBand && state.theme;
  const yubiMood =
    state.screen === "quiz"
      ? state.answerState
      : state.screen === "result"
      ? state.score >= 4
        ? "correct"
        : state.score <= 1
        ? "wrong"
        : "idle"
      : "idle";
  const yubiSrc = `${import.meta.env.BASE_URL}yubi.png`;

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">ユビーと けんこうクイズ！</h1>
        <img className={`yubi yubi--${yubiMood}`} src={yubiSrc} alt="ユビー" />
      </header>

      {state.screen === "home" && (
        <section className="card center">
          <p>ユビーが 3たくクイズを だすよ！</p>
          <button className="button" onClick={() => dispatch({ type: "START" })}>
            はじめる
          </button>
        </section>
      )}

      {state.screen === "select" && (
        <section className="card">
          <h2>ねんれいを えらんでね</h2>
          <div className="grid cols-3" style={{ marginBottom: 16 }}>
            {(["4-6", "7-9", "10-12"] as AgeBand[]).map((age) => (
              <button
                key={age}
                className={`button ${state.ageBand === age ? "secondary" : "ghost"}`}
                onClick={() => dispatch({ type: "SET_AGE", ageBand: age })}
              >
                {age}
              </button>
            ))}
          </div>

          <h2>テーマを えらんでね</h2>
          <div className="grid">
            {([
              { key: "hygiene_sleep_food" },
              { key: "illness" },
              { key: "body" }
            ] as { key: Theme; label: string }[]).map((item) => (
              <button
                key={item.key}
                className={`button ${state.theme === item.key ? "secondary" : "ghost"}`}
                onClick={() => dispatch({ type: "SET_THEME", theme: item.key })}
              >
                {getThemeLabel(item.key, state.ageBand)}
              </button>
            ))}
          </div>

          <div className="center" style={{ marginTop: 24 }}>
            <button
              className="button"
              disabled={!canStart}
              onClick={() => {
                if (!state.ageBand || !state.theme) return;
                const picked = pickQuestions(state.ageBand, state.theme);
                dispatch({ type: "BEGIN_QUIZ", questions: picked });
              }}
            >
              スタート
            </button>
            <div style={{ marginTop: 12 }}>
              <button className="button ghost" onClick={() => dispatch({ type: "BACK_HOME" })}>
                ホームへ
              </button>
            </div>
          </div>
        </section>
      )}

      {state.screen === "quiz" && currentQuestion && (
        <section className="card">
          <div className="progress">もんだい {state.currentIndex + 1} / {totalCount}</div>
          <h2>
            <RubyText text={currentQuestion.question} />
          </h2>

          <div className="grid" style={{ marginTop: 16 }}>
            {currentQuestion.choices.map((choice, index) => {
              const isSelected = state.selectedIndex === index;
              const isCorrect = index === currentQuestion.answer_index;
              const showState = state.answerState !== "idle";
              const className = [
                "choice",
                showState && isCorrect ? "correct" : "",
                showState && isSelected && !isCorrect ? "wrong" : ""
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <button
                  key={choice}
                  className={className}
                  disabled={state.answerState !== "idle"}
                  onClick={() => {
                    if (state.answerState !== "idle") return;
                    const correct = index === currentQuestion.answer_index;
                    playSfx(correct ? "correct" : "wrong");
                    dispatch({ type: "ANSWER", isCorrect: correct, selectedIndex: index });
                  }}
                >
                  <RubyText text={choice} />
                </button>
              );
            })}
          </div>

          {state.answerState !== "idle" && (
            <>
              <div className="reaction-wrap">
                <img
                  className={`yubi yubi--small yubi--${state.answerState}`}
                  src={yubiSrc}
                  alt="ユビーのリアクション"
                />
                <YubiReaction
                  status={state.answerState}
                  message={
                    state.answerState === "correct"
                      ? currentQuestion.correct_comment
                      : currentQuestion.wrong_comment
                  }
                />
              </div>
              <p style={{ marginTop: 8 }}>
                <RubyText text={currentQuestion.explain} />
              </p>
              {currentQuestion.mistake_tip && (
                <p className="mistake-tip">
                  <strong>まちがえやすいポイント：</strong>
                  <RubyText text={currentQuestion.mistake_tip} />
                </p>
              )}
              <div style={{ marginTop: 12 }}>
                <button className="button" onClick={() => dispatch({ type: "NEXT" })}>
                  つぎへ
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {state.screen === "result" && (
        <section className="card center">
          <h2>せいかい {state.score} / {totalCount}</h2>
          <p>
            {state.score >= 4
              ? "すごい！とっても げんき博士！"
              : state.score >= 2
              ? "いいね！つぎは もっと できるよ！"
              : "だいじょうぶ！ゆっくり まなぼう！"}
          </p>
          <div style={{ marginTop: 16 }}>
            <button
              className="button"
              onClick={() => {
                if (!state.ageBand || !state.theme) return;
                const picked = pickQuestions(state.ageBand, state.theme);
                dispatch({ type: "RESTART", questions: picked });
              }}
            >
              もういちど
            </button>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="button ghost" onClick={() => dispatch({ type: "BACK_HOME" })}>
              ホームへ
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
