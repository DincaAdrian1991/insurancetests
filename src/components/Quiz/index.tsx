import { useState } from 'react';
import {
  Container,
  Segment,
  Item,
  Divider,
  Button,
  Icon,
  Message,
  Menu,
  Header
} from 'semantic-ui-react';

import Countdown from '../Countdown';
import type { AnswerOption, Question, QuestionResult, QuizResult } from '../../types';

interface QuizProps {
  data: Question[];
  countdownTime: number;
  endQuiz: (result: QuizResult) => void;
}

const Quiz = ({ data, countdownTime, endQuiz }: QuizProps) => {

  const [questionIndex, setQuestionIndex] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [userSelectedAnswer, setuserSelectedAnswer] = useState<string | null>(null);
  const [questionsAndAnswers, setQuestionsAndAnswers] = useState<QuestionResult[]>([]);
  const [timeTaken, setTimeTaken] = useState(0);

  const handleItemClick = ({ id }: AnswerOption) => {
    setuserSelectedAnswer(id);
  };

  const handleNext = () => {
    let point = 0;
    if (userSelectedAnswer === data[questionIndex].answers[0].id) {
      point = 1;
    }

    const qna = questionsAndAnswers;
    qna.push({
      question: data[questionIndex].question,
      user_answer: userSelectedAnswer,
      correct_answer: data[questionIndex].answers[0].text,
      point
    });

    if (questionIndex === data.length - 1) {
      return endQuiz({
        totalQuestions: data.length,
        correctAnswers: correctAnswers + point,
        timeTaken,
        questionsAndAnswers: qna
      });
    }

    setCorrectAnswers(correctAnswers + point);
    setQuestionIndex(questionIndex + 1);
    setuserSelectedAnswer(null);
    setQuestionsAndAnswers(qna);
  };

  const timeOver = (timeTaken: number) => {
    return endQuiz({
      totalQuestions: data.length,
      correctAnswers,
      timeTaken,
      questionsAndAnswers
    });
  };

  return (
    <Item.Header>
      <Container>
        <Segment>
          <Item.Group divided>
            <Item>
              <Item.Content>
                <Item.Extra>
                  <Header as="h1" block floated="left">
                    <Icon name="info circle" />
                    <Header.Content>
                      {`Question No.${questionIndex + 1} of ${data.length}`}
                    </Header.Content>
                  </Header>
                  <Countdown
                    countdownTime={countdownTime}
                    timeOver={timeOver}
                    setTimeTaken={setTimeTaken}
                  />
                </Item.Extra>
                <br />
                <Item.Meta>
                  <Message size="huge" floating>
                    <b>{`Q. ${data[questionIndex].question}`}</b>
                  </Message>
                  <br />
                  <Item.Description>
                    <h3>Please choose one of the following answers:</h3>
                  </Item.Description>
                  <Divider />
                  <Menu vertical fluid size="massive">
                    {data[questionIndex].options.map(option => {

                      return (
                        <Menu.Item
                          key={option.id}
                          name={option.id}
                          active={userSelectedAnswer === option.id}
                          onClick={() => handleItemClick(option)}
                        >
                          {option.text}
                        </Menu.Item>
                      );
                    })}
                  </Menu>
                </Item.Meta>
                <Divider />
                <Item.Extra>
                  <Button
                    primary
                    content="Next"
                    onClick={handleNext}
                    floated="right"
                    size="big"
                    icon="right chevron"
                    labelPosition="right"
                    disabled={!userSelectedAnswer}
                  />
                </Item.Extra>
              </Item.Content>
            </Item>
          </Item.Group>
        </Segment>
        <br />
      </Container>
    </Item.Header>
  );
};

export default Quiz;
