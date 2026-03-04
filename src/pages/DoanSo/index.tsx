import React, { useState, useEffect } from 'react';
import { Card, InputNumber, Button, Typography, Row, Col, Statistic, Space } from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { QuestionOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const GameDoanSo: React.FC = () => {
	const [targetNumber, setTargetNumber] = useState<number>(0);
	const [guess, setGuess] = useState<number | null>(null);
	const [attempts, setAttempts] = useState<number[]>([]);
	const [gameOver, setGameOver] = useState<boolean>(false);
	const [compareSymbol, setCompareSymbol] = useState<string>('?');

	const initGame = () => {
		setTargetNumber(Math.floor(Math.random() * 100) + 1);
		setAttempts([]);
		setGameOver(false);
		setGuess(null);
		setCompareSymbol('/');
	};

	useEffect(() => { initGame(); }, []);

	const handleGuess = () => {
		if (guess === null || guess < 1 || guess > 100) return;

		const newAttempts = [...attempts, guess];
		setAttempts(newAttempts);

		if (guess === targetNumber) {
			setCompareSymbol('=');
			setGameOver(true);
		} else {
			setCompareSymbol(guess < targetNumber ? '<' : '>');
			if (newAttempts.length >= 10) setGameOver(true);
		}
	};

	return (
		<PageContainer>
			<Card bordered={false} style={{ background: '#f0f2f5', borderRadius: '8px' }}>
				<Row gutter={24} align="middle" justify="center" style={{ minHeight: '300px' }}>

					{/* BÊN TRÁI: NHẬP SỐ */}
					<Col span={8}>
						<Card title="Nhập số bạn đoán" >
							<InputNumber
								min={1}
								max={100}
								style={{ width: '100%', fontSize: '24px' }}
								value={guess}
								onChange={(val) => setGuess(val)}
								disabled={gameOver}
								placeholder="1-100"
							/>
							<Button
								type="primary"
								block
								size="large"
								onClick={handleGuess}
								disabled={gameOver || guess === null}
								style={{ marginTop: '16px' }}
							>
								Đoán
							</Button>
						</Card>
					</Col>

					{/* Ở GIỮA: KÝ HIỆU SO SÁNH */}
					<Col span={4} style={{ textAlign: 'center' }}>
						<div style={{ fontSize: '64px', fontWeight: 'bold', color: '#1890ff' }}>
							{compareSymbol}
						</div>
						<Text type="secondary">So sánh</Text>
					</Col>

					{/* BÊN PHẢI: Ô CHỨA BÍ MẬT */}
					<Col span={8}>
						<Card
							style={{
								height: '180px',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								background: gameOver ? '#d9f7be' : '#fff',
								border: '2px dashed #adc6ff'
							}}
						>
							{gameOver ? (
								<Statistic title="Số đúng là" value={targetNumber} valueStyle={{ fontSize: '48px', color: '#52c41a' }} />
							) : (
								<QuestionOutlined style={{ fontSize: '64px', color: '#bfbfbf' }} />
							)}
						</Card>
					</Col>

				</Row>

				<Space direction="vertical" align="center" style={{ width: '100%', marginTop: '24px' }}>
					<Text strong>Lượt đã dùng: {attempts.length} / 10</Text>
					<Text type="secondary">Lịch sử: {attempts.join(' | ')}</Text>
					<Button size="large" onClick={initGame}>Chơi lại</Button>
				</Space>
			</Card>
		</PageContainer>
	);
};

export default GameDoanSo;
