import { useState, type MouseEvent } from 'react';
import { Container, Menu, type MenuItemProps } from 'semantic-ui-react';

import Stats from './Stats';
import QNA from './QNA';
import type { QuizResult } from '../../types';

interface ResultProps extends QuizResult {
  resetQuiz: () => void;
}

const Result = ({
  totalQuestions,
  correctAnswers,
  timeTaken,
  questionsAndAnswers,
  resetQuiz
}: ResultProps) => {
  const [activeTab, setActiveTab] = useState<string | undefined>('Stats');

  const handleTabClick = (_e: MouseEvent, { name }: MenuItemProps) => {
    setActiveTab(name);
  };

  return (
    <Container>
      <Menu fluid widths={2}>
        <Menu.Item
          name="Stats"
          active={activeTab === 'Stats'}
          onClick={handleTabClick}
        />
        <Menu.Item
          name="QNA"
          active={activeTab === 'QNA'}
          onClick={handleTabClick}
        />
      </Menu>
      {activeTab === 'Stats' && (
        <Stats
          totalQuestions={totalQuestions}
          correctAnswers={correctAnswers}
          timeTaken={timeTaken}
          resetQuiz={resetQuiz}
        />
      )}
      {activeTab === 'QNA' && <QNA questionsAndAnswers={questionsAndAnswers} />}
      <br />
    </Container>
  );
};

export default Result;
