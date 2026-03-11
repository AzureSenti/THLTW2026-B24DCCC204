import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import { Card, Button, Typography, Space, Row, Col, Table, Statistic, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

type Choice = 'Kéo' | 'Búa' | 'Bao';
type GameResult = 'Thắng' | 'Thua' | 'Hòa';

interface HistoryRecord {
	key: number;
	round: number;
	player: Choice;
	computer: Choice;
	result: GameResult;
}

const CHOICES: Choice[] = ['Kéo', 'Búa', 'Bao'];

const WINNING_CONDITIONS: Record<Choice, Choice> = {
	'Kéo': 'Bao',  // Kéo thắng Bao
	'Búa': 'Kéo',  // Búa thắng Kéo
	'Bao': 'Búa',  // Bao thắng Búa
};

const OanTuTi: React.FC = () => {
	const [history, setHistory] = useState<HistoryRecord[]>([]);
	const [currentRound, setCurrentRound] = useState<{ player: Choice; computer: Choice; result: GameResult } | null>(null);

	const [score, setScore] = useState({ win: 0, lose: 0, draw: 0 });

	const handlePlay = (playerChoice: Choice) => {
		const randomIdx = Math.floor(Math.random() * CHOICES.length);
		const computerChoice = CHOICES[randomIdx];

		let result: GameResult;
		if (playerChoice === computerChoice) {
			result = 'Hòa';
		} else if (WINNING_CONDITIONS[playerChoice] === computerChoice) {
			result = 'Thắng';
		} else {
			result = 'Thua';
		}

		setScore(prev => ({
			...prev,
			win: result === 'Thắng' ? prev.win + 1 : prev.win,
			lose: result === 'Thua' ? prev.lose + 1 : prev.lose,
			draw: result === 'Hòa' ? prev.draw + 1 : prev.draw,
		}));

		setCurrentRound({ player: playerChoice, computer: computerChoice, result });

		setHistory(prev => [
			{
				key: prev.length + 1,
				round: prev.length + 1,
				player: playerChoice,
				computer: computerChoice,
				result,
			},
			...prev,
		]);
	};

	const getResultColor = (res: GameResult) => {
		if (res === 'Thắng') return 'success';
		if (res === 'Thua') return 'error';
		return 'default';
	};

	const columns: ColumnsType<HistoryRecord> = [
		{ title: 'Ván', dataIndex: 'round', width: 80, align: 'center' },
		{ title: 'Bạn chọn', dataIndex: 'player', align: 'center', render: (val) => <b>{val}</b> },
		{ title: 'Máy chọn', dataIndex: 'computer', align: 'center' },
		{
			title: 'Kết quả',
			dataIndex: 'result',
			align: 'center',
			render: (val: GameResult) => <Tag color={getResultColor(val)}>{val}</Tag>
		},
	];

	return (
		<PageContainer title="Trò Chơi Oẳn Tù Tì">
			<Card title="Đấu Trường" style={{ textAlign: 'center', height: '100%' }}>
				<Space size="large" style={{ marginBottom: 32 }}>
					<Button size="large" onClick={() => handlePlay('Kéo')} style={{ width: 100, height: 60, fontSize: 18 }}>✌️ Kéo</Button>
					<Button size="large" onClick={() => handlePlay('Búa')} style={{ width: 100, height: 60, fontSize: 18 }}>✊ Búa</Button>
					<Button size="large" onClick={() => handlePlay('Bao')} style={{ width: 100, height: 60, fontSize: 18 }}>✋ Bao</Button>
				</Space>

				{currentRound ? (
					<div style={{ padding: 20, background: '#fafafa', borderRadius: 8 }}>
						<Row align="middle" justify="space-around">
							<Col>
								<Text type="secondary">Bạn</Text>
								<Title level={2} style={{ margin: 0 }}>{currentRound.player}</Title>
							</Col>
							<Col>
								<Title level={4} style={{ color: '#bfbfbf' }}>VS</Title>
							</Col>
							<Col>
								<Text type="secondary">Máy tính</Text>
								<Title level={2} style={{ margin: 0 }}>{currentRound.computer}</Title>
							</Col>
						</Row>
						<Title level={3} type={getResultColor(currentRound.result) as any} style={{ marginTop: 24 }}>
							{currentRound.result === 'Hòa' ? 'HÒA NHAU!' : `BẠN ${currentRound.result.toUpperCase()}!`}
						</Title>
					</div>
				) : (
					<div style={{ padding: 40 }}>
						<Text type="secondary">Hãy chọn Kéo, Búa hoặc Bao để bắt đầu!</Text>
					</div>
				)}
			</Card>

			<Card title="Bảng Điểm & Lịch Sử" style={{ height: '100%' }}>
				<Row gutter={16} style={{ marginBottom: 24, textAlign: 'center' }}>
					<Col span={8}><Statistic title="Thắng" value={score.win} valueStyle={{ color: '#3f8600' }} /></Col>
					<Col span={8}><Statistic title="Hòa" value={score.draw} /></Col>
					<Col span={8}><Statistic title="Thua" value={score.lose} valueStyle={{ color: '#cf1322' }} /></Col>
				</Row>

				<Table
					dataSource={history}
					columns={columns}
					pagination={{ pageSize: 5 }}
					size="small"
				/>
			</Card>
		</PageContainer>
	);
};

export default OanTuTi;
