import { useState } from 'react';

import Layout from '../Layout';
import Main from '../Main';
import Quiz from '../Quiz';
import Result from '../Result';
import type { QuizResult, QuizSettings } from '../../types';

type Screen =
  | { name: 'home' }
  | { name: 'quiz'; settings: QuizSettings }
  | { name: 'result'; result: QuizResult };

const App = () => {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  const startQuiz = (settings: QuizSettings) => setScreen({ name: 'quiz', settings });

  if (screen.name === 'quiz') {
    return <Quiz {...screen.settings} endQuiz={result => setScreen({ name: 'result', result })} />;
  }

  return (
    <Layout>
      {screen.name === 'home' ? (
        <Main startQuiz={startQuiz} />
      ) : (
        <Result {...screen.result} startQuiz={startQuiz} goHome={() => setScreen({ name: 'home' })} />
      )}
    </Layout>
  );
};

export default App;
